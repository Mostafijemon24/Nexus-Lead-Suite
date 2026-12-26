<?php
/**
 * Fired during plugin deactivation.
 *
 * @package nexulesuite_
 */

declare(strict_types=1);

namespace nexulesuite_;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Handles deactivation-time cleanup (no data removal by default).
 */
final class Deactivator {

	/**
	 * Runs on plugin deactivation.
	 *
	 * @param bool $network_wide Whether a multisite network deactivates the plugin for every site.
	 * @return void
	 */
	public static function deactivate( $network_wide = false ): void {
		if ( is_multisite() && $network_wide && ! wp_is_large_network() ) {
			foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $site_id ) {
				switch_to_blog( (int) $site_id );
				wp_clear_scheduled_hook( 'nexulesuite_purge_form_submissions' );
				wp_clear_scheduled_hook( 'nexulesuite_purge_report_pdfs' );
				restore_current_blog();
			}
		}

		wp_clear_scheduled_hook( 'nexulesuite_purge_form_submissions' );
		wp_clear_scheduled_hook( 'nexulesuite_purge_report_pdfs' );
		flush_rewrite_rules();
	}
}
