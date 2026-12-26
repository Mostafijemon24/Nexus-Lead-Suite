<?php
/**
 * Files visitors send with a form.
 *
 * They are kept outside the Media Library, under random names without an extension, and
 * can only be read through {@see Form_Files::handle_download()} by an administrator.
 *
 * @package nexulesuite_
 */

namespace nexulesuite_\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Form_Files
 */
final class Form_Files {

	/** Folder inside uploads. */
	private const DIR = 'nexulesuite-form-files';

	/** Files one visitor (IP address) may send per hour. */
	private const FILES_PER_HOUR = 60;

	/** Largest total size that is attached to the notification e-mail. */
	private const MAX_ATTACH_BYTES = 10485760;

	/** Limits a form field can choose from. */
	public const MAX_SIZE_MB = 50;
	public const MAX_FILES   = 5;

	/**
	 * File types by group. Nothing here can run in a browser or on the server.
	 *
	 * @return array<string,array<string,string>>
	 */
	private static function type_groups(): array {
		return array(
			'images'    => array(
				'jpg|jpeg|jpe' => 'image/jpeg',
				'png'          => 'image/png',
				'gif'          => 'image/gif',
				'webp'         => 'image/webp',
			),
			'documents' => array(
				'pdf'  => 'application/pdf',
				'doc'  => 'application/msword',
				'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
				'xls'  => 'application/vnd.ms-excel',
				'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'odt'  => 'application/vnd.oasis.opendocument.text',
				'txt'  => 'text/plain',
				'csv'  => 'text/csv',
			),
		);
	}

	/**
	 * Upload settings of a field with safe values. Used when saving the form and when reading it.
	 *
	 * @param array<string,mixed> $settings Field settings.
	 * @return array{groups:array<int,string>,maxSizeMb:int,maxFiles:int,attach:bool}
	 */
	public static function clean_settings( array $settings ): array {
		$in     = isset( $settings['upload'] ) && is_array( $settings['upload'] ) ? $settings['upload'] : array();
		$known  = array_keys( self::type_groups() );
		$groups = isset( $in['groups'] ) && is_array( $in['groups'] ) ? array_values( array_intersect( $known, $in['groups'] ) ) : array();

		return array(
			'groups'    => array() === $groups ? $known : $groups,
			'maxSizeMb' => max( 1, min( self::MAX_SIZE_MB, (int) ( $in['maxSizeMb'] ?? 5 ) ) ),
			'maxFiles'  => max( 1, min( self::MAX_FILES, (int) ( $in['maxFiles'] ?? 1 ) ) ),
			'attach'    => ! empty( $in['attach'] ),
		);
	}

	/**
	 * What a field accepts on this server.
	 *
	 * @param array<string,mixed> $settings Field settings.
	 * @return array{mimes:array<string,string>,extensions:array<int,string>,maxBytes:int,maxFiles:int,attach:bool}
	 */
	public static function rules( array $settings ): array {
		$clean = self::clean_settings( $settings );
		$mimes = array();
		foreach ( $clean['groups'] as $group ) {
			$mimes += self::type_groups()[ $group ];
		}
		$bytes  = $clean['maxSizeMb'] * MB_IN_BYTES;
		$server = (int) wp_max_upload_size();

		return array(
			'mimes'      => $mimes,
			'extensions' => explode( '|', implode( '|', array_keys( $mimes ) ) ),
			'maxBytes'   => $server > 0 ? min( $bytes, $server ) : $bytes,
			'maxFiles'   => $clean['maxFiles'],
			'attach'     => $clean['attach'],
		);
	}

	/**
	 * Largest request the server reads, less room for the other fields. 0 means no limit.
	 */
	public static function max_request_bytes(): int {
		$post = (int) wp_convert_hr_to_bytes( (string) ini_get( 'post_max_size' ) );

		return $post > 0 ? max( 1, $post - 262144 ) : 0;
	}

	/**
	 * Checks the files sent for one field.
	 *
	 * @param string              $input    Input name.
	 * @param array<string,mixed> $settings Field settings.
	 * @param string              $label    Field label, for messages.
	 * @param array<int,array{name:string,tmp:string,size:int,type:string}> $files Accepted files (by reference).
	 * @return string Message for the visitor, or empty when all is well.
	 */
	public static function read( string $input, array $settings, string $label, array &$files ): string {
		$files = array();
		// phpcs:disable WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput -- called only from the nonce-verified AJAX handler; every value is checked below.
		$raw = isset( $_FILES[ $input ] ) && is_array( $_FILES[ $input ] ) ? $_FILES[ $input ] : array();
		// phpcs:enable
		$rules = self::rules( $settings );
		$names = (array) ( $raw['name'] ?? array() );

		foreach ( $names as $i => $name ) {
			$part  = static function ( string $key ) use ( $raw, $i ) {
				$list = (array) ( $raw[ $key ] ?? array() );
				return $list[ $i ] ?? null;
			};
			$error = $part( 'error' );
			$tmp   = $part( 'tmp_name' );
			if ( UPLOAD_ERR_NO_FILE === $error ) {
				continue;
			}
			if ( UPLOAD_ERR_INI_SIZE === $error || UPLOAD_ERR_FORM_SIZE === $error ) {
				return self::too_large( $label, $rules['maxBytes'] );
			}
			if ( UPLOAD_ERR_OK !== $error || ! is_string( $name ) || ! is_string( $tmp ) || ! is_uploaded_file( $tmp ) ) {
				/* translators: %s: field label */
				return sprintf( __( 'The file for "%s" did not arrive. Please try again.', 'nexus-lead-suite' ), $label );
			}

			$size = (int) filesize( $tmp );
			$name = self::clean_name( $name );
			if ( $size > $rules['maxBytes'] ) {
				return self::too_large( $label, $rules['maxBytes'] );
			}
			$found = $size > 0 ? wp_check_filetype_and_ext( $tmp, $name, $rules['mimes'] ) : array();
			if ( empty( $found['ext'] ) || empty( $found['type'] ) ) {
				return sprintf(
					/* translators: 1: field label, 2: list of file types */
					__( 'The file for "%1$s" cannot be used. Allowed: %2$s.', 'nexus-lead-suite' ),
					$label,
					implode( ', ', $rules['extensions'] )
				);
			}
			$files[] = array(
				'name' => $name,
				'tmp'  => $tmp,
				'size' => $size,
				'type' => (string) $found['type'],
			);
		}

		if ( count( $files ) > $rules['maxFiles'] ) {
			/* translators: 1: number of files, 2: field label */
			return sprintf( _n( 'Please choose at most %1$d file for "%2$s".', 'Please choose at most %1$d files for "%2$s".', $rules['maxFiles'], 'nexus-lead-suite' ), $rules['maxFiles'], $label );
		}

		return '';
	}

	/**
	 * Counts files per visitor and hour, so the form cannot be used to fill the disk.
	 *
	 * @param int $count Files in this request.
	 * @return bool False when the visitor is over the limit.
	 */
	public static function within_limit( int $count ): bool {
		$limit = (int) apply_filters( 'nexulesuite_form_files_per_hour', self::FILES_PER_HOUR );
		$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( (string) $_SERVER['REMOTE_ADDR'] ) ) : '';
		$key   = 'nexulesuite_ff_' . substr( hash( 'sha256', $ip . '|' . gmdate( 'YmdH' ) ), 0, 32 );
		$used  = (int) get_transient( $key );
		if ( $limit > 0 && $used + $count > $limit ) {
			return false;
		}
		set_transient( $key, $used + $count, HOUR_IN_SECONDS );

		return true;
	}

	/**
	 * Moves a checked file into the private folder.
	 *
	 * @param array{name:string,tmp:string,size:int,type:string} $file Accepted file.
	 * @return string Key of the stored file, or empty on failure.
	 */
	public static function store( array $file ): string {
		$dir = self::dir( true );
		if ( '' === $dir ) {
			return '';
		}
		$key = bin2hex( random_bytes( 16 ) );
		// phpcs:ignore Generic.PHP.ForbiddenFunctions.Found -- wp_handle_upload() would publish the file under its own name.
		if ( ! move_uploaded_file( $file['tmp'], $dir . '/' . $key ) ) {
			return '';
		}

		return $key;
	}

	/**
	 * Full path of a stored file.
	 *
	 * @param mixed $key File key.
	 * @return string Empty when there is no such file.
	 */
	public static function path( $key ): string {
		if ( ! is_string( $key ) || 1 !== preg_match( '/^[0-9a-f]{32}$/D', $key ) ) {
			return '';
		}
		$dir  = self::dir( false );
		$path = '' === $dir ? '' : $dir . '/' . $key;

		return '' !== $path && is_file( $path ) ? $path : '';
	}

	/**
	 * Deletes stored files.
	 *
	 * @param array<int,mixed> $keys File keys.
	 * @return void
	 */
	public static function delete( array $keys ): void {
		foreach ( $keys as $key ) {
			$path = self::path( $key );
			if ( '' !== $path ) {
				wp_delete_file( $path );
			}
		}
	}

	/**
	 * Deletes files that are older than the submissions they belong to are kept.
	 *
	 * @param int $days Retention in days.
	 * @return void
	 */
	public static function purge_older_than( int $days ): void {
		$dir = self::dir( false );
		if ( '' === $dir ) {
			return;
		}
		$cut = time() - $days * DAY_IN_SECONDS;
		foreach ( (array) scandir( $dir ) as $name ) {
			$path = self::path( $name );
			if ( '' !== $path && (int) filemtime( $path ) < $cut ) {
				wp_delete_file( $path );
			}
		}
	}

	/**
	 * Address where an administrator can download a file.
	 *
	 * @param string $key File key.
	 */
	public static function url( string $key ): string {
		return add_query_arg(
			array(
				'action' => 'nexulesuite_form_file',
				'file'   => $key,
			),
			admin_url( 'admin-post.php' )
		);
	}

	/**
	 * Files that fit in the notification e-mail, as wp_mail() attachments (file name => path).
	 *
	 * @param array<int,array<string,mixed>> $files Stored files.
	 * @return array<string,string> Empty when they are too large together.
	 */
	public static function attachments( array $files ): array {
		$out   = array();
		$total = 0;
		foreach ( $files as $file ) {
			$path = self::path( $file['key'] ?? '' );
			if ( '' === $path ) {
				continue;
			}
			$total += (int) $file['size'];
			$name   = (string) $file['name'];
			for ( $n = 2; isset( $out[ $name ] ); $n++ ) {
				$name = $n . '-' . $file['name'];
			}
			$out[ $name ] = $path;
		}

		return $total > self::MAX_ATTACH_BYTES ? array() : $out;
	}

	/**
	 * Sends a file to a logged-in administrator (admin-post.php?action=nexulesuite_form_file).
	 *
	 * Reading only, so the link works from the notification e-mail without a nonce.
	 *
	 * @return void
	 */
	public static function handle_download(): void {
		if ( ! is_user_logged_in() ) {
			auth_redirect();
		}
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have permission to open this file.', 'nexus-lead-suite' ), '', array( 'response' => 403 ) );
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only, administrators only.
		$key  = isset( $_GET['file'] ) ? sanitize_text_field( wp_unslash( (string) $_GET['file'] ) ) : '';
		$path = self::path( $key );
		$name = '' === $path ? '' : Form_Submissions_Store::file_name( $key );
		if ( '' === $name ) {
			wp_die( esc_html__( 'This file no longer exists. Files are deleted together with their submission.', 'nexus-lead-suite' ), '', array( 'response' => 404 ) );
		}

		while ( ob_get_level() > 0 ) {
			ob_end_clean();
		}
		$ascii = trim( (string) preg_replace( '/[^A-Za-z0-9._-]+/', '-', remove_accents( $name ) ), '-' );
		nocache_headers();
		header( 'Content-Type: application/octet-stream' );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Content-Disposition: attachment; filename="' . ( '' === $ascii ? 'file' : $ascii ) . '"; filename*=UTF-8\'\'' . rawurlencode( $name ) );
		header( 'Content-Length: ' . (string) filesize( $path ) );
		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile -- streams the file without loading it into memory.
		readfile( $path );
		exit;
	}

	/**
	 * @param string $label Field label.
	 * @param int    $bytes Limit.
	 */
	private static function too_large( string $label, int $bytes ): string {
		/* translators: 1: field label, 2: size such as "5 MB" */
		return sprintf( __( 'The file for "%1$s" is too large. The limit is %2$s per file.', 'nexus-lead-suite' ), $label, (string) size_format( $bytes ) );
	}

	/**
	 * File name as the visitor knows it, without anything a path or header could misread.
	 *
	 * @param string $name Name sent by the browser.
	 */
	private static function clean_name( string $name ): string {
		$name = wp_basename( str_replace( '\\', '/', wp_check_invalid_utf8( $name, true ) ) );
		$name = trim( (string) preg_replace( '/[\x00-\x1F\x7F<>:"\/\\\\|?*%]+/', '-', $name ), " .-" );
		$ext  = (string) pathinfo( $name, PATHINFO_EXTENSION );
		$base = (string) pathinfo( $name, PATHINFO_FILENAME );
		if ( '' === $ext ) {
			return $name;
		}
		$base = function_exists( 'mb_substr' ) ? mb_substr( $base, 0, 100 ) : substr( $base, 0, 100 );

		return ( '' === $base ? 'file' : $base ) . '.' . $ext;
	}

	/**
	 * The private folder.
	 *
	 * @param bool $create Create it when missing.
	 * @return string Path without a trailing slash, or empty.
	 */
	private static function dir( bool $create ): string {
		$uploads = wp_upload_dir( null, false );
		if ( empty( $uploads['basedir'] ) ) {
			return '';
		}
		$dir = untrailingslashit( (string) $uploads['basedir'] ) . '/' . self::DIR;
		if ( is_dir( $dir ) ) {
			return $dir;
		}
		if ( ! $create || ! wp_mkdir_p( $dir ) ) {
			return '';
		}
		// Apache refuses direct requests. On other servers the random names keep the files private.
		$guards = array(
			'.htaccess' => "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n",
			'index.php' => "<?php\n// Silence is golden.\n",
		);
		foreach ( $guards as $file => $content ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- WP_Filesystem is not available for visitors.
			file_put_contents( $dir . '/' . $file, $content );
		}

		return $dir;
	}
}
