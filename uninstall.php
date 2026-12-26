<?php
/**
 * Uninstall handler.
 *
 * By default no data is removed (safe accidental delete). To erase plugin tables,
 * options, and related transients when the plugin is deleted:
 *
 * - Set option `nexulesuite_erase_on_uninstall` to `1` while the plugin is active, or
 * - Define `nexulesuite_UNINSTALL_DELETE_DATA` as true in wp-config.php before uninstalling.
 *
 * @package nexulesuite_
 */

// Exit if uninstall not called from WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Option keys stored by Nexus Lead Suite (wp_options / per-site).
 *
 * @return array<int, string>
 */
function nexulesuite_uninstall_option_keys(): array {
	return array(
		'nexulesuite_db_version',
		'nexulesuite_ca_rw_ok',
		'nexulesuite_migrate_nav_client_off_v3',
		'nexulesuite_migrate_auto_popup_off_v1',
		'nexulesuite_migrate_livechat_off_v1',
		'nexulesuite_general_settings_v1',
		'nexulesuite_global_appearance_v1',
		'nexulesuite_a11y_lang_v1',
		'nexulesuite_migrate_menu_groups_v1',
		'nexulesuite_migrate_step_option_keys_v1',
		'step_forms_builder_v0',
		'step_recaptcha_keys_v0',
		'step_turnstile_keys_v0',
		'nexulesuite_forms_builder_v0',
		'nexulesuite_recaptcha_keys_v0',
		'nexulesuite_turnstile_keys_v0',
		'nexulesuite_client_links_v1',
		'nexulesuite_menu_items_v1',
		'nexulesuite_popups_v1',
		'nexulesuite_email_templates_v1',
		'nexulesuite_email_templates',
		'nexulesuite_smtp_settings',
		'nexulesuite_erase_on_uninstall',
	);
}

/**
 * Whether this uninstall should delete the plugin data of the current site.
 *
 * On a network, the main site's choice covers every site; any other site decides for itself.
 *
 * @return bool
 */
function nexulesuite_uninstall_should_erase_data(): bool {
	if ( defined( 'nexulesuite_UNINSTALL_DELETE_DATA' ) && nexulesuite_UNINSTALL_DELETE_DATA ) {
		return true;
	}
	if ( get_option( 'nexulesuite_erase_on_uninstall' ) === '1' ) {
		return true;
	}

	return is_multisite() && get_blog_option( get_main_site_id(), 'nexulesuite_erase_on_uninstall' ) === '1';
}

/**
 * Drops custom tables, options, and transients for the current blog.
 *
 * @global \wpdb $wpdb WordPress database abstraction object.
 * @return void
 */
function nexulesuite_uninstall_delete_site_data(): void {
	global $wpdb;

	$interactions = $wpdb->prefix . 'nexulesuite_interactions';
	$submissions  = $wpdb->prefix . 'nexulesuite_submissions';
	$chat_logs    = $wpdb->prefix . 'nexulesuite_chat_logs';
	$ai_vectors   = $wpdb->prefix . 'nexulesuite_ai_vectors';

	// Table identifiers are built from $wpdb->prefix only.
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.DirectDatabaseQuery.SchemaChange,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter -- intentional uninstall cleanup.
	$wpdb->query( "DROP TABLE IF EXISTS `{$interactions}`" );
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.DirectDatabaseQuery.SchemaChange,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter -- intentional uninstall cleanup.
	$wpdb->query( "DROP TABLE IF EXISTS `{$submissions}`" );
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.DirectDatabaseQuery.SchemaChange,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter -- intentional uninstall cleanup.
	$wpdb->query( "DROP TABLE IF EXISTS `{$chat_logs}`" );
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.DirectDatabaseQuery.SchemaChange,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,PluginCheck.Security.DirectDB.UnescapedDBParameter -- intentional uninstall cleanup.
	$wpdb->query( "DROP TABLE IF EXISTS `{$ai_vectors}`" );

	foreach ( nexulesuite_uninstall_option_keys() as $key ) {
		delete_option( $key );
	}

	// Per-page Visual Editor changes. Media restored from a backup stays in the Media Library.
	delete_post_meta_by_key( '_nexulesuite_ve_dom_patches' );

	// Generated report PDFs live outside the database.
	$nexulesuite_uploads = wp_upload_dir();
	if ( ! empty( $nexulesuite_uploads['basedir'] ) ) {
		$nexulesuite_report_dir = trailingslashit( (string) $nexulesuite_uploads['basedir'] ) . 'Nexus-Lead-Suite';
		$nexulesuite_pdfs       = is_dir( $nexulesuite_report_dir ) ? glob( trailingslashit( $nexulesuite_report_dir ) . '*.pdf' ) : array();
		if ( is_array( $nexulesuite_pdfs ) ) {
			foreach ( $nexulesuite_pdfs as $nexulesuite_pdf ) {
				wp_delete_file( $nexulesuite_pdf );
			}
		}
	}

	// Files visitors sent with a form: random names without an extension.
	if ( ! empty( $nexulesuite_uploads['basedir'] ) ) {
		$nexulesuite_files_dir = trailingslashit( (string) $nexulesuite_uploads['basedir'] ) . 'nexulesuite-form-files';
		foreach ( is_dir( $nexulesuite_files_dir ) ? (array) scandir( $nexulesuite_files_dir ) : array() as $nexulesuite_file ) {
			if ( 1 === preg_match( '/^([0-9a-f]{32}|\.htaccess|index\.php)$/D', (string) $nexulesuite_file ) ) {
				wp_delete_file( trailingslashit( $nexulesuite_files_dir ) . $nexulesuite_file );
			}
		}
	}

	$like_transient        = $wpdb->esc_like( '_transient_nexulesuite_' ) . '%';
	$like_timeout          = $wpdb->esc_like( '_transient_timeout_nexulesuite_' ) . '%';
	$like_site_transient   = $wpdb->esc_like( '_site_transient_nexulesuite_' ) . '%';
	$like_site_timeout     = $wpdb->esc_like( '_site_transient_timeout_nexulesuite_' ) . '%';

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching -- intentional uninstall cleanup.
	$wpdb->query(
		$wpdb->prepare(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s",
			$like_transient,
			$like_timeout,
			$like_site_transient,
			$like_site_timeout
		)
	);
}

if ( ! is_multisite() ) {
	if ( nexulesuite_uninstall_should_erase_data() ) {
		nexulesuite_uninstall_delete_site_data();
	}
	return;
}

$nexulesuite_site_ids = get_sites(
	array(
		'fields' => 'ids',
		'number' => 0,
	)
);

// Decide for every site first: erasing the main site also removes its choice.
$nexulesuite_erase_ids = array();
foreach ( (array) $nexulesuite_site_ids as $nexulesuite_site_id ) {
	switch_to_blog( (int) $nexulesuite_site_id );
	if ( nexulesuite_uninstall_should_erase_data() ) {
		$nexulesuite_erase_ids[] = (int) $nexulesuite_site_id;
	}
	restore_current_blog();
}

foreach ( $nexulesuite_erase_ids as $nexulesuite_site_id ) {
	switch_to_blog( $nexulesuite_site_id );
	nexulesuite_uninstall_delete_site_data();
	restore_current_blog();
}
