<p align="center">
  <img src="docs/assets/banner.svg" alt="Nexus Lead Suite: lead capture, on-site engagement and analytics for WordPress" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/WordPress-6.2%2B-21759B?logo=wordpress&logoColor=white" alt="WordPress 6.2+">
  <img src="https://img.shields.io/badge/PHP-7.4%2B-777BB4?logo=php&logoColor=white" alt="PHP 7.4+">
  <img src="https://img.shields.io/badge/license-GPL--2.0--or--later-blue" alt="License GPL-2.0-or-later">
</p>

# Nexus Lead Suite

A WordPress plugin for lead capture: forms, popups, floating action buttons, email notifications and an AI chatbot
that answers from your own content, with one activity log across all of them.

The admin is a React single-page app shipped as a compiled bundle. The public side is plain JavaScript and CSS.

No third-party service is contacted until you enable a feature and enter your own credentials for it.
[`readme.txt`](readme.txt) lists every service and the data it receives under *External services*.

<p align="center">
  <img src="docs/screenshots/form-builder-editor.png" alt="Form Builder: canvas, field settings and conditional logic" width="100%">
</p>

[Install](#install) · [Getting started](#getting-started) · [Configuration](#configuration) ·
[Integrations](#integrations) · [Server notes](#server-notes) · [REST API](#rest-api) · [Development](#development) · [Changelog](#changelog)

## Features

The admin lives under the **Nexus** menu. Each screen has a footer with Discard and Save; nothing is written until
you save.

**Forms**
- Single and multi-step forms built from 24 field and layout types: name, email, text, textarea, dropdown, radio,
  checkbox, phone, address, date, time, date and time, password, website, number, file upload, terms and conditions,
  1 to 4 column layouts, page break, reCAPTCHA and Turnstile.
- Conditional logic, confirmation messages or redirects, per-form notifications, appearance settings, import and
  export, starter templates, and a preview that renders the form as visitors see it.
- `[nexulesuite_form id="form-1"]` renders a form anywhere shortcodes work.
- File uploads with type, size and count limits. Files stay outside the Media Library, only administrators can
  download them, and they are deleted with their submission.
- Submissions are stored for 30 days by default, with filters, a detail pane and CSV export. Each one can also be
  POSTed as JSON to a webhook.

**Popups**
- Triggers: time delay, scroll depth, exit intent, or a click on a button class or smart button.
- Display conditions per popup, and a site-wide rule for which popup opens automatically and on which pages it
  must not.

**Smart Buttons**
- Groups of floating buttons (call, email, open popup, link, notify) with their own display conditions, ordering
  and colors.

**Email**
- HTML notification templates with merge tags (`{formName}`, `{btnName}`, `{dateTime}`, `{ipAddress}`, `{pageUrl}`
  and others) and recipient lists. Script and style blocks are stripped on save.
- Delivery through PHP `mail()`, any SMTP server, or Gmail and Microsoft 365 over OAuth 2.0.

**AI chatbot**
- Floating widget or inline embed (`[nexulesuite_chat]`), FAQ answers, quick-action buttons, and lead capture during
  the conversation.
- Answers from your published content, which is embedded and stored in a table in your own database.
- Providers: OpenAI, Anthropic, Google Gemini, Groq, DeepSeek, Mistral, Together AI, OpenRouter and xAI, with Voyage AI
  for embeddings only, or a self-hosted server running Ollama.

**Accessibility and language dock**
- An accessibility widget, a Google Website Translator switcher, the live-chat button and a custom button in one
  floating stack, each with its own position and display conditions.

**Analytics**
- Activity log of form submissions, tracked clicks, popup triggers and mail status, with filters, PDF export and
  emailed reports.
- Chatbot reports with transcripts, intent and sentiment.
- Client report links: tokenized URLs under `/report-access/` that show only the sections you allow and can expire
  after a set number of days.
- A visual editor for inspecting tracked elements on the live site and adjusting their button classes (`popup:`,
  `mail:`, `notify:`).

## Screenshots

| | |
| :---: | :---: |
| <img src="docs/screenshots/analytics.png" alt="Analytics"><br>Analytics | <img src="docs/screenshots/form-builder.png" alt="Form Builder"><br>Form Builder |
| <img src="docs/screenshots/form-preview.png" alt="Form preview"><br>Form preview | <img src="docs/screenshots/form-submissions.png" alt="Form Submissions"><br>Submissions |
| <img src="docs/screenshots/popups.png" alt="Popups"><br>Popups | <img src="docs/screenshots/smart-buttons.png" alt="Smart Buttons"><br>Smart Buttons |
| <img src="docs/screenshots/email.png" alt="Email templates"><br>Email | <img src="docs/screenshots/accessibility-language.png" alt="Accessibility and Language"><br>Acc & Lang |
| <img src="docs/screenshots/settings.png" alt="Settings"><br>Settings | <img src="docs/screenshots/frontend-form.png" alt="Front-end form"><br>A form on the front end |

<p align="center">
  <img src="docs/screenshots/mobile-form-builder.png" alt="Form Builder at phone width" width="240">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-settings.png" alt="Settings at phone width" width="240">
</p>

## Requirements

- WordPress 6.2 or newer (tested up to 7.2)
- PHP 7.4 or newer
- HTTPS for the OAuth mailers and the captcha services
- Permalinks set to anything other than *Plain*, for the REST API and the `/report-access/` route
- Node.js, only to work on the admin app (see [Development](#development))

## Install

Download a zip from [Releases](https://github.com/Mostafijemon24/Nexus-Lead-Suite/releases) and upload it under
**Plugins → Add New → Upload Plugin**, or clone into the plugins directory. The compiled admin bundle is committed,
so there is no build step.

```bash
cd wp-content/plugins
git clone https://github.com/Mostafijemon24/Nexus-Lead-Suite.git nexus-lead-suite
```

```bash
wp plugin activate nexus-lead-suite
```

Activation creates four tables (`wp_nexulesuite_interactions`, `wp_nexulesuite_submissions`,
`wp_nexulesuite_chat_logs`, `wp_nexulesuite_ai_vectors`) and schedules two daily cleanup events. Schema upgrades run
on the next admin page load after an update.

## Getting started

1. **Forms → Templates:** create a form from a template, for example *Contact Form*.
2. Copy the form's shortcode into a page.
3. Submit the form on the site. The entry appears under **Forms → Submissions** and in **Analytics**.
4. **Settings → SMTP / Email:** choose a mailer and use **Send Test Email**.
5. **Email:** create a notification template, then select it under **Settings → General & Navigation → Events Email
   Template**.

## Configuration

Settings are stored in WordPress options prefixed `nexulesuite_`.

| Settings tab | Contents |
| --- | --- |
| General & Navigation | Footer navigation, events email template, client report access, report logo, global font |
| Auto Popup Logic | Which popup opens automatically, its triggers, and excluded pages |
| AI Chatbot | Provider or server connection, models, knowledge-base training, FAQ, quick-action buttons, Auto-Setup |
| SMTP / Email | Mailer, From name and address, test send |
| Export Settings | Export and import of a full JSON backup of settings and records, and the switch that erases all data when the plugin is deleted |

### `wp-config.php` constants

| Constant | Purpose |
| --- | --- |
| `nexulesuite_SMTP_ENABLED`, `nexulesuite_SMTP_HOST`, `nexulesuite_SMTP_PORT`, `nexulesuite_SMTP_SECURE`, `nexulesuite_SMTP_USER`, `nexulesuite_SMTP_PASS`, `nexulesuite_SMTP_FROM_EMAIL`, `nexulesuite_SMTP_FROM_NAME` | Set SMTP from configuration instead of the database |
| `nexulesuite_SMTP_OAUTH_REDIRECT_URI` | Override the OAuth callback URL, for example a tunnel when developing on a `.local` host |
| `nexulesuite_UNINSTALL_DELETE_DATA` | `true` removes all plugin data when the plugin is deleted |
| `nexulesuite_VITE_DEV` | `true` loads the admin app from the Vite dev server |

### Filters

| Filter | Purpose |
| --- | --- |
| `nexulesuite_submission_retention_days` | Days to keep submissions. Default 30, clamped to 1–365. |
| `nexulesuite_form_webhook_payload` | The array sent to a form's webhook |
| `nexulesuite_ai_trainable_post_types` | Post types indexed for the chatbot's knowledge base |
| `nexulesuite_smtp_oauth_redirect_uri` | The OAuth callback URL |
| `nexulesuite_load_shortcodes_module` | Whether the front-end shortcodes module loads on a request |

The daily WP-Cron events are `nexulesuite_purge_form_submissions` and `nexulesuite_purge_report_pdfs`.

### Shortcodes

| Shortcode | Attributes (defaults) |
| --- | --- |
| `[nexulesuite_form]` | `id` (required) |
| `[nexulesuite_chat]` | `mode` (`inline`), `height` (`680`), `width` (`100%`), `max_width` (`none`), `full_width` (`no`), `hide_floating` (`yes`) |

### Uninstall

Deleting the plugin keeps its data unless the erase switch under **Settings → Export Settings** is on (option
`nexulesuite_erase_on_uninstall`) or `nexulesuite_UNINSTALL_DELETE_DATA` is defined as `true`.

## Integrations

<details>
<summary><strong>AI chatbot with a hosted provider</strong></summary>

1. Create an API key in the provider's console.
2. In **Settings → AI Chatbot**, choose the provider and paste the key. Keys are encrypted before they are stored and
   are not sent back to the browser.
3. Choose a chat model and an embedding model. Anthropic, Groq, DeepSeek, Together AI and xAI have no embedding
   model in the plugin's catalog, so pair them with another provider for embeddings; Voyage AI is offered for
   embeddings only.
4. **Test Connection**, then **Train Now** to index your published content into `wp_nexulesuite_ai_vectors`. The index
   is not updated when content changes, so train again after publishing or editing. **Clear Memory** empties the
   index.
5. Add FAQ answers and quick-action buttons if you want them.
6. Show the widget with **Acc & Lang → Enable Live Chat**, or place `[nexulesuite_chat]` on a page.
</details>

<details>
<summary><strong>AI chatbot with a self-hosted server</strong></summary>

The plugin can talk to a server you run instead of a hosted provider. That server is not part of this repository.
The plugin calls these routes on the Server URL you enter, with `Authorization: Bearer <key>`:

`GET /health`, `POST /provider/test`, `POST /ingest`, `POST /reset`, `POST /chat`, `POST /analyze`

The plugin's Ollama defaults are `qwen3:8b` for chat and `nomic-embed-text` for embeddings:

```bash
ollama pull qwen3:8b
ollama pull nomic-embed-text
```

In **Settings → AI Chatbot**, choose the self-hosted server, enter the Server URL and API key, then
**Test Connection** and **Train Now**.
</details>

<details>
<summary><strong>Gmail or Google Workspace (OAuth 2.0)</strong></summary>

1. In [Google Cloud Console](https://console.cloud.google.com), create a project, enable the Gmail API and configure
   the OAuth consent screen. The plugin requests the scope `https://mail.google.com/`.
2. Create an OAuth client ID of type *Web application*. Add the redirect URI shown on the SMTP tab as *Authorized
   Redirect URI*. It has this form:
   ```
   https://example.com/wp-admin/admin-post.php?action=nexulesuite_smtp_oauth_cb
   ```
3. In **Settings → SMTP / Email**, choose Gmail, enter the client ID and secret, save, and authorize with the mailbox
   that should send.
4. **Send Test Email**.

The Gmail and Outlook presets use port 587 with STARTTLS.
</details>

<details>
<summary><strong>Microsoft 365 or Outlook (OAuth 2.0)</strong></summary>

1. In the [Azure portal](https://portal.azure.com), register an app under Microsoft Entra ID with the same redirect
   URI as above (type *Web*).
2. Create a client secret. Add the delegated permissions `SMTP.Send` and `offline_access`.
3. Enable Authenticated SMTP for the mailbox in the Microsoft 365 admin center.
4. In **Settings → SMTP / Email**, choose Outlook, enter the application (client) ID and secret, save, authorize, and
   **Send Test Email**.
</details>

<details>
<summary><strong>Other SMTP servers</strong></summary>

Choose **Other SMTP** and enter host, port, encryption, username, password and the From name and address.

| Provider | Host | Port |
| --- | --- | --- |
| Amazon SES | `email-smtp.<region>.amazonaws.com` | 587 |
| Brevo | `smtp-relay.brevo.com` | 587 |
| Mailgun | `smtp.mailgun.org` | 587 |
| Postmark | `smtp.postmarkapp.com` | 587 |
| SendGrid | `smtp.sendgrid.net` | 587 |

Publish SPF and DKIM records for the From domain.
</details>

<details>
<summary><strong>reCAPTCHA and Turnstile</strong></summary>

Get a site key and secret key from [Google reCAPTCHA](https://www.google.com/recaptcha/admin) or from Turnstile in
the Cloudflare dashboard. In the Form Builder, add the reCAPTCHA or Turnstile field from **Insert Form Fields** and
enter the keys in its settings. Tokens are verified on the server at submission.
</details>

<details>
<summary><strong>Webhook (CRM or automation tool)</strong></summary>

Enter a webhook URL on the form's **Notifications & Integrations** tab. Each accepted submission is POSTed there as
JSON. A site-wide URL for all forms can be set with the `submissionWebhookUrl` field of the `settings/general` REST
route.
</details>

<details>
<summary><strong>Google Website Translator</strong></summary>

Turn on the language switcher in **Acc & Lang**. The visitor's browser loads Google's translator widget only while
the switcher is enabled.
</details>

## Server notes

The plugin runs wherever WordPress 6.2 and PHP 7.4 run. These server settings limit specific features:

| Setting | Affects |
| --- | --- |
| `upload_max_filesize`, `post_max_size` (and `client_max_body_size` on Nginx) | Importing a settings backup; logo and chat image uploads; files sent with a form |
| `max_execution_time` (and `fastcgi_read_timeout` on Nginx) | Knowledge-base training on large sites; slow provider responses |
| `memory_limit` | PDF report generation |

**Scheduled cleanup.** The two daily events run on WP-Cron, which only fires on page views. On a low-traffic site,
turn that off and run due events from the crontab of the user that owns the WordPress files:

```bash
wp config set DISABLE_WP_CRON true --raw
```

```
*/5 * * * * cd /var/www/example.com && wp cron event run --due-now >/dev/null 2>&1
```

**Updating.** `git pull` in the plugin directory, or upload a new zip and choose *Replace current with uploaded*.

**Backups.** **Settings → Export Settings** produces a JSON backup of the plugin's settings and records that can be
imported on another site. It does not replace a database backup.

## REST API

Namespace `/wp-json/nexulesuite_/v1/`. Admin routes require `manage_options`; the admin app sends a REST nonce in
`X-WP-Nonce`.

| Area | Routes |
| --- | --- |
| Forms | `GET/POST /forms`, `GET/POST /forms/global-appearance`, `GET /form-submissions`, `POST /form-submissions/delete`, `POST /render-shortcode`, `POST /forms/preview` |
| Captcha | `GET/POST /captcha/recaptcha`, `GET/POST /captcha/turnstile` |
| Popups and buttons | `GET/POST /popups`, `GET/POST /menu-items`, `GET /menu-items/condition-meta`, `GET /menu-items/content-search` |
| Email | `GET/POST /emails/templates`, `GET/POST /smtp/settings`, `POST /smtp/test`, `POST /smtp/oauth/start`, `POST /smtp/oauth/disconnect` |
| Settings | `GET/POST /settings/general`, `GET/POST /settings/accessibility-language`, `POST /settings/upload-chat-image`, `POST /settings/upload-report-logo`, `POST /settings/generate-client-access-link`, `GET/POST /settings/client-links`, `DELETE /settings/client-links/{id}`, `GET /settings/full-export`, `POST /settings/full-import`, `GET /settings/resolve-content` |
| Reports | `GET /reports/activities/list`, `POST /reports/activities/pdf`, `POST /reports/activities/email`, `POST /reports/combined/pdf`, `POST /reports/activities/clear` |
| Visual editor | `POST /visual-editor/toggle`, `POST /visual-editor/update` |
| AI (admin) | `POST /ai/test`, `POST /ai/train`, `POST /ai/reset`, `GET/POST /ai/faq`, `POST /ai/autogen`, `POST /ai/autogen/apply`, `GET /ai/logs`, `GET /ai/logs/detail`, `POST /ai/logs/clear` |
| Public | `POST /ai/chat`, `POST /ai/lead`, `POST /track/events` |

The three public routes take no login. Each checks its own nonce and is rate-limited per IP address. The report list,
PDF and email routes also accept a valid client report token, which is how the `/report-access/` page reads its data.

Front-end forms submit through `admin-ajax.php` with the action `nexulesuite_submit_form`. Click notifications use
`nexulesuite_trigger_notify`.

## Code layout

```
nexus-lead-suite.php     bootstrap and constants
core/                    activation, data stores, mailer, SMTP OAuth, PDF writer, backup export/import
api/class-rest-api.php   REST routes
ai/                      provider catalog and LLM client, prompts, file and PDF text extraction
public/                  shortcodes, forms runtime, popup bridge, tracker, visual editor, dock, client report page
admin/                   admin page loader (PHP) and the React source (admin/src)
assets/admin/            compiled admin bundle
assets/fonts/            bundled web fonts (SIL OFL)
languages/               translation template
docs/                    README images
```

Prefixes: `nexulesuite_` for the PHP namespace, hooks, options, REST namespace and shortcodes. The text domain and
admin menu slug are `nexus-lead-suite`.

## Security and privacy

- Admin REST routes check `manage_options`. Public routes check a nonce and apply a per-IP rate limit.
- AI API keys, OAuth secrets and captcha secret keys are encrypted before storage.
- Form answers are checked against the form on the server. Answers to password fields are not stored.
- The OAuth `state` value is a single-use transient, and the callback checks the user's capability.
- Client report links are random tokens. Each request is checked against the sections granted to that link and its
  expiry.
- The shipped plugin loads no fonts or images from third parties. Fonts are served from `assets/fonts/`.
- If you enable an external service, update your privacy policy to cover it. `readme.txt` lists what each one receives.

## Development

The admin app is React 18 built with Vite 6 and Tailwind CSS. The compiled bundle is committed, so PHP-only changes
need no Node.

| Path | Contents |
| --- | --- |
| `admin/src/shell` | App shell: sidebar, routing, page chrome |
| `admin/src/shared` | Components and helpers used by more than one screen |
| `admin/src/pages` | One module per admin screen |
| `admin/src/styles` | Design tokens, base styles, components, and per-page styles |

Rebuild the bundle after changing anything under `admin/src`:

```bash
cd admin
npm ci
npm run build
```

This writes `assets/admin/js/main.js`, `assets/admin/css/main.css` and `assets/admin/vite-manifest.json`. A clean
build of an unchanged tree reproduces the committed files byte for byte.

For hot reload, run `npm run dev` and add this to `wp-config.php`:

```php
define( 'nexulesuite_VITE_DEV', true );
```

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Admin pages are blank | Something is blocking `/wp-json/`. While logged in, `/wp-json/nexulesuite_/v1/settings/general` should return JSON. Permalinks must not be *Plain*. |
| OAuth fails on return from Google or Microsoft | The redirect URI registered with the provider must match the *Authorized Redirect URI* on the SMTP tab exactly, including the query string. |
| OAuth connects but the test email cannot authenticate | Gmail: the Gmail API must be enabled, and the account must be a test user unless the app is published. Microsoft: Authenticated SMTP must be enabled for the mailbox. |
| Cannot connect to the SMTP host | Many hosts block port 465. Use 587 with TLS. |
| AI test connection fails | Check the key, the model name, and that the server can make outbound HTTPS requests. For a self-hosted server, `GET /health` on the Server URL must respond. |
| Training stops early | Raise `max_execution_time` and `memory_limit`, then train again. |
| `/report-access/` returns 404 | Re-save permalinks or run `wp rewrite flush`. |

## Changelog

`readme.txt` has the complete history.

### 1.3.04

- Two tabs: saving settings, forms, popups, buttons or email templates that were changed somewhere else in the meantime now asks first instead of overwriting them.
- Reports: lists say how many entries there are in all, older activities can be loaded, and text a PDF cannot print is marked instead of missing. Scrolling and leaving the page now count as interactions; the empty Consultations tab is gone.
- Form builder: content, value, range, currency sign and number of stars can be set; steps can be named; fields can be moved with the arrow keys; a deleted form's number is not used again.
- Leaving the FAQ & Buttons or Live Chat section with unsaved changes asks first, and a form tells visitors without JavaScript that it cannot be sent.
- Settings: captcha secrets are stored encrypted, and you can choose to erase all data when the plugin is deleted (off by default).
- Visitors: fewer style files on form pages, automatic popups wait for an open popup, the accessibility panel works with the keyboard and screen readers, and form drafts are kept only until the tab is closed.

### 1.3.03

- Forms: the File Upload field works. Choose images, documents or both, the largest size, the number of files, and whether they are attached to the notification email.
- Files are private: they are not in the Media Library, only administrators can download them (from Form Submissions or the link in the email), and they are deleted with their submission, after 30 days at the latest.

### 1.3.02

- Security: form answers are checked on the server (required, e-mail, number, date, phone), AI tools can no longer be steered to addresses inside your network, and the AI, chat, tracking and e-mail endpoints have limits per visitor and per site.
- Forms: fields hidden by a rule stay hidden, Continue no longer sends a multi-step form early, checkbox groups accept any choice, two fields with the same label are both kept, and an entry is no longer lost on a page cached for longer than a day.
- Forms: a form with a file upload field can be sent again.
- Popups: the keyboard stays inside an open popup and returns to the link that opened it; a second message can be sent from the same popup.
- Admin: when saved data cannot be loaded, saving is turned off so it cannot be overwritten. Edits made while a save is running are kept, and leaving a page with unsaved changes asks first.
- Admin: Discard brings back your last saved settings, the popup heading keeps the order you type in, importing a form asks before replacing one, and the submissions CSV holds every row.
- Fixes for multisite clean-up, uninstall, backup import, long Bengali text, dark mode, right-to-left pages and PHP notices.

### 1.3.01

- Design: the admin, forms, popups, chat, accessibility and language dock, mobile bar, emails, client report and PDF follow the Nexus UI Kit (colours, type, spacing, corners, states).
- Admin: Form Submissions shows its search and filters as labelled fields and lists visitors by name and email; the save bar shows when there are unsaved changes; delete and clear actions use one confirmation dialog.
- Forms: labels sit above their fields, multi-step forms show numbered steps and step titles with Back and Continue, and a field that stops the form shows its error message below it.
- Popup: the floating dock hides while a popup is open, so it no longer covers the close button on phones.
- Defaults only: colours and sizes already saved in your settings, forms and popups are kept.

## Limitations

- Uploaded form files are not part of the JSON backup and are not scanned for viruses.
- The PDF report marks letters its font does not have, such as Bengali, with `[?]`. Use the browser's Print view for those.
- Submissions are deleted after the retention period. Send them to a CRM through the webhook if you need them longer.
- AI providers, the OAuth mailers and the captcha services need accounts you create yourself.
- Settings are per site on multisite.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE). Bundled web fonts are under the SIL Open Font License 1.1; see
[`assets/fonts/OFL.txt`](assets/fonts/OFL.txt).

Copyright © 2026 Mostafij Emon.

---

<div align="center">

### Author

**Md Mostafijur Rahman (Mostafij Emon)**<br>
Lead Website Designer &amp; full-stack developer · Dhaka, Bangladesh

[![Portfolio](https://img.shields.io/badge/Portfolio-mostafijemon.com-0D152C?style=flat-square)](https://mostafijemon.com)
[![GitHub](https://img.shields.io/badge/GitHub-Mostafijemon24-181717?style=flat-square&logo=github)](https://github.com/Mostafijemon24)
[![Email](https://img.shields.io/badge/Email-hello%40mostafijemon.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@mostafijemon.com)

If this project is useful to you, please give it a ⭐. It helps other people find it.

</div>
