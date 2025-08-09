<?php

/**
 * WordPress RSVP Widget Plugin
 * Integrates with your Firebase backend and SendGrid email system
 * 
 * Plugin Name: Elkdonis RSVP Widget
 * Description: Embeddable RSVP widgets that integrate with your Firebase meeting system
 * Version: 1.0
 * Author: Elkdonis Arts Collective
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class ElkdonisRSVPWidget
{

    private $firebase_config;

    public function __construct()
    {
        add_action('init', array($this, 'init'));
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_shortcode('elkdonis_rsvp', array($this, 'rsvp_shortcode'));
        add_action('admin_menu', array($this, 'admin_menu'));
        add_action('admin_init', array($this, 'admin_init'));
    }

    public function init()
    {
        // Initialize plugin
        $this->firebase_config = get_option('elkdonis_firebase_config', array());
    }

    public function enqueue_scripts()
    {
        // Only load on pages that have the shortcode
        global $post;
        if (is_object($post) && has_shortcode($post->post_content, 'elkdonis_rsvp')) {
            wp_enqueue_script(
                'elkdonis-rsvp-widget',
                plugin_dir_url(__FILE__) . 'WordPressRSVPVanilla.js',
                array(),
                '1.0',
                true
            );

            wp_enqueue_style(
                'elkdonis-rsvp-widget-css',
                plugin_dir_url(__FILE__) . 'wordpress-rsvp-widget.css',
                array(),
                '1.0'
            );

            // Pass Firebase config to JavaScript
            wp_localize_script('elkdonis-rsvp-widget', 'elkdonisRSVP', array(
                'firebaseConfig' => $this->firebase_config,
                'ajaxUrl' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('elkdonis_rsvp_nonce')
            ));
        }
    }

    public function rsvp_shortcode($atts)
    {
        $atts = shortcode_atts(array(
            'meeting_id' => '',
            'theme' => 'wordpress',
            'compact' => 'true',
            'show_stats' => 'true',
            'show_event_details' => 'true',
            'guest_mode' => 'true',
            'height' => 'auto',
            'width' => '100%'
        ), $atts);

        if (empty($atts['meeting_id'])) {
            return '<div style="color: red; padding: 1rem; border: 1px solid red;">Error: meeting_id is required for RSVP widget</div>';
        }

        if (empty($this->firebase_config)) {
            return '<div style="color: red; padding: 1rem; border: 1px solid red;">Error: Firebase configuration not set. Please configure in WordPress admin.</div>';
        }

        $widget_id = 'rsvp-widget-' . uniqid();
        $firebase_config_json = json_encode($this->firebase_config);

        $output = sprintf(
            '<div id="%s" 
                  data-rsvp-widget="true"
                  data-meeting-id="%s" 
                  data-firebase-config=\'%s\'
                  data-theme="%s"
                  data-compact="%s"
                  data-show-stats="%s"
                  data-show-event-details="%s"
                  data-guest-mode="%s"
                  style="width: %s; height: %s; margin: 1rem 0;">
                <div style="text-align: center; padding: 2rem; color: #666;">
                    Loading RSVP widget...
                </div>
            </div>',
            esc_attr($widget_id),
            esc_attr($atts['meeting_id']),
            esc_attr($firebase_config_json),
            esc_attr($atts['theme']),
            esc_attr($atts['compact']),
            esc_attr($atts['show_stats']),
            esc_attr($atts['show_event_details']),
            esc_attr($atts['guest_mode']),
            esc_attr($atts['width']),
            esc_attr($atts['height'])
        );

        return $output;
    }

    public function admin_menu()
    {
        add_options_page(
            'Elkdonis RSVP Settings',
            'Elkdonis RSVP',
            'manage_options',
            'elkdonis-rsvp',
            array($this, 'admin_page')
        );
    }

    public function admin_init()
    {
        register_setting('elkdonis_rsvp_settings', 'elkdonis_firebase_config');

        add_settings_section(
            'elkdonis_firebase_section',
            'Firebase Configuration',
            array($this, 'firebase_section_callback'),
            'elkdonis_rsvp_settings'
        );

        add_settings_field(
            'firebase_api_key',
            'Firebase API Key',
            array($this, 'firebase_api_key_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );

        add_settings_field(
            'firebase_auth_domain',
            'Firebase Auth Domain',
            array($this, 'firebase_auth_domain_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );

        add_settings_field(
            'firebase_project_id',
            'Firebase Project ID',
            array($this, 'firebase_project_id_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );

        add_settings_field(
            'firebase_storage_bucket',
            'Firebase Storage Bucket',
            array($this, 'firebase_storage_bucket_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );

        add_settings_field(
            'firebase_messaging_sender_id',
            'Firebase Messaging Sender ID',
            array($this, 'firebase_messaging_sender_id_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );

        add_settings_field(
            'firebase_app_id',
            'Firebase App ID',
            array($this, 'firebase_app_id_callback'),
            'elkdonis_rsvp_settings',
            'elkdonis_firebase_section'
        );
    }

    public function admin_page()
    {
?>
        <div class="wrap">
            <h1>Elkdonis RSVP Widget Settings</h1>

            <div style="background: #fff; border: 1px solid #ccd0d4; padding: 20px; margin: 20px 0;">
                <h2>🎯 How to Use</h2>
                <p><strong>Shortcode:</strong> <code>[elkdonis_rsvp meeting_id="your-meeting-id"]</code></p>

                <h3>Available Parameters:</h3>
                <ul>
                    <li><code>meeting_id</code> - Required: Your Firebase meeting ID</li>
                    <li><code>theme</code> - wordpress, default, minimal (default: wordpress)</li>
                    <li><code>compact</code> - true/false (default: true)</li>
                    <li><code>show_stats</code> - true/false (default: true)</li>
                    <li><code>show_event_details</code> - true/false (default: true)</li>
                    <li><code>guest_mode</code> - true/false (default: true)</li>
                </ul>

                <h3>Examples:</h3>
                <code>[elkdonis_rsvp meeting_id="abc123"]</code><br>
                <code>[elkdonis_rsvp meeting_id="abc123" theme="minimal" compact="false"]</code>

                <h3>📧 Email Integration</h3>
                <p>This widget automatically integrates with your SendGrid email system. When users RSVP, they'll receive confirmation emails via your Firebase Functions.</p>
            </div>

            <form method="post" action="options.php">
                <?php
                settings_fields('elkdonis_rsvp_settings');
                do_settings_sections('elkdonis_rsvp_settings');
                submit_button();
                ?>
            </form>

            <div style="background: #f0f6fc; border: 1px solid #0969da; padding: 20px; margin: 20px 0;">
                <h3>🔧 Current Configuration</h3>
                <pre style="background: #f6f8fa; padding: 10px; border-radius: 4px; overflow-x: auto;">
<?php echo json_encode($this->firebase_config, JSON_PRETTY_PRINT); ?>
                </pre>
            </div>
        </div>
<?php
    }

    public function firebase_section_callback()
    {
        echo '<p>Enter your Firebase configuration details. You can find these in your Firebase Console → Project Settings → General → Your apps → Firebase SDK snippet → Config.</p>';
    }

    public function firebase_api_key_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['apiKey']) ? $config['apiKey'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[apiKey]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }

    public function firebase_auth_domain_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['authDomain']) ? $config['authDomain'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[authDomain]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }

    public function firebase_project_id_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['projectId']) ? $config['projectId'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[projectId]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }

    public function firebase_storage_bucket_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['storageBucket']) ? $config['storageBucket'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[storageBucket]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }

    public function firebase_messaging_sender_id_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['messagingSenderId']) ? $config['messagingSenderId'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[messagingSenderId]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }

    public function firebase_app_id_callback()
    {
        $config = get_option('elkdonis_firebase_config', array());
        $value = isset($config['appId']) ? $config['appId'] : '';
        echo '<input type="text" name="elkdonis_firebase_config[appId]" value="' . esc_attr($value) . '" style="width: 100%; max-width: 400px;" />';
    }
}

// Initialize the plugin
new ElkdonisRSVPWidget();

?>