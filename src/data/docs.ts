export interface DocPage {
  slug: string;
  title: string;
  summary: string;
  body: string;
}

// Content is derived from the canonical documentation in the main Lithium
// repository (README.md and docs/). Keep it accurate: only describe behavior
// that exists in the source.
export const docs: DocPage[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    summary: 'What Lithium is, how it is built and the first steps on a Linux server.',
    body: `
<p>Lithium is a lightweight, Rust-native platform for deploying and operating applications on your own Linux server. It runs as a small control plane on a systemd host and keeps its state in SQLite or PostgreSQL.</p>
<h2>Components</h2>
<ul>
<li><strong>lithiumd</strong> is the unprivileged control-plane daemon. It serves the dashboard, the management API and receives Git webhooks.</li>
<li><strong>lithium-privd</strong> is the privileged helper. It listens on a Unix socket, verifies the caller UID, and performs only a fixed allowlist of operations such as creating application users and installing systemd units.</li>
<li><strong>lithium</strong> is the CLI. It authenticates to the local daemon with a root-only token.</li>
</ul>
<h2>First steps</h2>
<ol>
<li>Check the host with <code>lithium doctor</code>.</li>
<li>Install with <code>lithium install</code>; see <a href="../installation/">Installation</a>.</li>
<li>Open the dashboard on <code>127.0.0.1:8080</code> through an SSH tunnel and create the administrator.</li>
<li>Create an application and deploy it; see <a href="../applications/">Applications</a>.</li>
</ol>
<h2>Design goals</h2>
<p>Lithium stays small: one binary per component, no mandatory Node.js, Python, Docker or external database, and predictable deployment behavior with immutable releases, health checks and rollback.</p>`,
  },
  {
    slug: 'installation',
    title: 'Installation',
    summary: 'Install Lithium on Linux with systemd and verify the installation.',
    body: `
<p>Lithium targets Linux with systemd. Build the workspace and run the installer once as root.</p>
<pre><code>cargo build --workspace --release --locked
sudo ./target/release/lithium install
lithium doctor</code></pre>
<h2>What the installer does</h2>
<ul>
<li>Creates the <code>lithium</code> service user and the directories under <code>/etc/lithium</code>, <code>/var/lib/lithium</code> and <code>/run/lithium</code>.</li>
<li>Installs <code>lithiumd</code>, <code>lithium-privd</code> and <code>lithium</code> and the systemd units and socket.</li>
<li>Lets you choose SQLite or PostgreSQL. For PostgreSQL, the connection URL is stored in <code>/etc/lithium/secrets/database-url</code> with mode 0640, never passed as a command argument.</li>
<li>Verifies the database connection and applies migrations before the services start.</li>
</ul>
<h2>Non-interactive install</h2>
<pre><code>sudo lithium install --database sqlite
sudo lithium install --database postgres --database-url-file /root/pg-url</code></pre>
<p>Re-running the installer keeps the existing configuration and database backend and replaces the binaries.</p>
<h2>Access</h2>
<p>The dashboard binds to <code>127.0.0.1:8080</code>. Use an SSH tunnel:</p>
<pre><code>ssh -L 8080:127.0.0.1:8080 user@server</code></pre>`,
  },
  {
    slug: 'requirements',
    title: 'Requirements',
    summary: 'Supported platform, toolchains and optional runtimes.',
    body: `
<h2>Required</h2>
<ul>
<li>Linux with systemd and cgroup v2.</li>
<li>Root access for the one-time installation.</li>
<li>Rust 1.89 or newer to build from source, plus OpenSSL development headers for PostgreSQL TLS.</li>
</ul>
<h2>Optional</h2>
<ul>
<li><strong>Caddy</strong> for domains and automatic HTTPS when <code>[caddy] enabled = true</code>.</li>
<li><strong>Podman or Docker</strong> for the Dockerfile, Compose and Railpack build strategies.</li>
<li><strong>Railpack</strong> for automatic framework detection builds.</li>
<li><strong>Node.js, Python, Go, Ruby, PHP, Java, .NET</strong> only if your applications use them. Lithium itself does not need them.</li>
<li><strong>PostgreSQL 16+</strong> as an alternative to the default SQLite database.</li>
</ul>
<p>Run <code>lithium doctor</code> to see which components are available on a host.</p>`,
  },
  {
    slug: 'configuration',
    title: 'Configuration',
    summary: 'Daemon configuration file, environment variables and database settings.',
    body: `
<p>The daemon reads <code>/etc/lithium/config.toml</code> and <code>LITHIUM_*</code> environment variables at startup. Create a systemd drop-in to add environment variables.</p>
<h2>Database</h2>
<pre><code>[database]
backend = "sqlite"            # or "postgres"
postgres_url_file = "/etc/lithium/secrets/database-url"
postgres_max_connections = 4
postgres_connect_timeout_secs = 10
postgres_connect_retries = 5</code></pre>
<p><code>LITHIUM_DATABASE_BACKEND</code> and <code>LITHIUM_DATABASE_URL</code> override the file. Credentials are redacted in logs and errors.</p>
<h2>Build scheduler</h2>
<ul>
<li><code>build_concurrency</code>: maximum parallel builds.</li>
<li><code>build_memory_mb</code>, <code>build_cpu_quota_percent</code>, <code>build_timeout_secs</code>: per-build limits.</li>
<li><code>build_min_free_memory_mb</code> and <code>build_min_free_disk_mb</code>: builds wait or fail when the host is low on resources.</li>
</ul>
<h2>Security-related keys</h2>
<ul>
<li><code>cookie_secure</code>: set to <code>true</code> when the dashboard is served over HTTPS.</li>
<li><code>allow_public_bind</code>: required before binding to a non-loopback address.</li>
<li><code>caddy.enabled</code>: enables domain routing through Caddy.</li>
</ul>
<h2>Project configuration</h2>
<p>An optional <code>lithium.toml</code> in a repository describes a project: builder, commands, port, health check, resource limits, CI steps and deployment rules. Run <code>lithium build plan &lt;path&gt;</code> to see the effective plan.</p>`,
  },
  {
    slug: 'cli',
    title: 'CLI reference',
    summary: 'Common lithium commands for day-to-day operations.',
    body: `
<p>The <code>lithium</code> CLI uses the token in <code>/run/lithium/cli.token</code> and must run as root or as the <code>lithium</code> service user.</p>
<h2>Status and diagnostics</h2>
<pre><code>lithium status
lithium doctor
lithium config validate
lithium db status</code></pre>
<h2>Applications</h2>
<pre><code>lithium app create --name "My API" --repo https://github.com/you/api.git \\
  --branch main --strategy native --start-command "./server" --port 3000
lithium app list
lithium app show &lt;app-id&gt;
lithium app deploy &lt;app-id&gt; --watch
lithium app logs &lt;app-id&gt; --lines 200
lithium app restart &lt;app-id&gt;
lithium app rollback &lt;app-id&gt; &lt;deployment-id&gt;
lithium app env set &lt;app-id&gt; KEY value --secret --scope runtime
lithium app domains add &lt;app-id&gt; app.example.com
lithium app webhook &lt;app-id&gt;</code></pre>
<h2>Deployments and builds</h2>
<pre><code>lithium deployments list --app &lt;app-id&gt;
lithium build detect &lt;path&gt;
lithium build plan &lt;path&gt;
lithium build plan &lt;path&gt; --generate</code></pre>
<h2>Backup and database</h2>
<pre><code>lithium backup create
lithium backup restore &lt;file&gt; --yes
lithium db migrate --to postgres --url-file /root/pg-url --switch --yes
lithium db migrate --to sqlite --sqlite-path /var/lib/lithium/lithium.db --switch --yes</code></pre>`,
  },
  {
    slug: 'applications',
    title: 'Applications',
    summary: 'Create, configure and operate applications.',
    body: `
<p>An application describes where the code comes from and how it is built and run. Create one from the dashboard (<strong>Applications → New application</strong>) or the CLI.</p>
<h2>Settings</h2>
<dl class="kv">
<dt>Repository</dt><dd>HTTPS or SSH Git URL. Do not embed credentials in the URL.</dd>
<dt>Branch</dt><dd>Branch to deploy. Optionally pin a commit SHA.</dd>
<dt>Build strategy</dt><dd>Native (systemd), Static, Railpack, Dockerfile or Compose.</dd>
<dt>Commands</dt><dd>Optional install, build and start commands. Empty values use detected defaults.</dd>
<dt>Port</dt><dd>The port the application listens on. Health checks and Caddy routes use it.</dd>
<dt>Health check</dt><dd>HTTP path or TCP port with interval, timeout, retries and start period.</dd>
<dt>Resources</dt><dd>MemoryHigh, MemoryMax, CPUQuota, CPUWeight, TasksMax and build limits.</dd>
</dl>
<h2>Environment variables</h2>
<p>Variables can be scoped to build, runtime or both. Secret values are masked after saving and are never returned by the API or HTML again.</p>
<h2>Operations</h2>
<p>Deploy, restart, stop and start are available on the application page. Static applications are served by Caddy and cannot be started as a process.</p>
<h2>Storage</h2>
<p>Persistent data lives in <code>/var/lib/lithium/apps/&lt;id&gt;/data</code> and survives deployments, rollbacks and application deletion. Native persistent directories are linked into every release.</p>`,
  },
  {
    slug: 'deployment',
    title: 'Deployment',
    summary: 'The deployment lifecycle, logs, health checks and rollback.',
    body: `
<h2>Lifecycle</h2>
<ol>
<li>The deployment is queued. Only one deployment runs per application at a time.</li>
<li>Lithium clones the repository at the selected branch or commit.</li>
<li>The build runs as the unprivileged <code>lithiumd</code> user with memory, CPU and time limits.</li>
<li>Output is copied into an immutable release directory.</li>
<li>The application starts as its own unprivileged user (native) or container.</li>
<li>Health checks must pass. A process that merely started is not a successful deployment.</li>
<li>On failure, Lithium restores the previous working release and records the error.</li>
</ol>
<h2>Logs</h2>
<p>The deployment page streams the build and start log over Server-Sent Events. Logs are written to disk with a size cap and can be downloaded.</p>
<h2>Rollback</h2>
<p>Every successful deployment stays available. Use <strong>Roll back</strong> on the Deployments tab or <code>lithium app rollback &lt;app-id&gt; &lt;deployment-id&gt;</code>. A rollback creates a new deployment record that activates the earlier release.</p>
<h2>Cancellation</h2>
<p>An active deployment can be cancelled from the dashboard or <code>lithium deployments cancel</code>. Child processes are terminated and the state is recorded as cancelled.</p>
<h2>Limitations</h2>
<p>Zero-downtime switching is not guaranteed for native systemd applications; there is a short restart window.</p>`,
  },
  {
    slug: 'deployment-strategies',
    title: 'Deployment strategies',
    summary: 'Native, Static, Railpack, Dockerfile and Compose.',
    body: `
<table>
<thead><tr><th>Strategy</th><th>Use it for</th><th>Needs</th></tr></thead>
<tbody>
<tr><td><code>native</code></td><td>Long-running processes started by systemd</td><td>systemd</td></tr>
<tr><td><code>static</code></td><td>Pre-built HTML, CSS and JS assets</td><td>Caddy for HTTP</td></tr>
<tr><td><code>railpack</code></td><td>Automatic detection of common frameworks</td><td>Railpack 0.x and a container runtime</td></tr>
<tr><td><code>dockerfile</code></td><td>Projects that already ship a Dockerfile</td><td>Podman or Docker</td></tr>
<tr><td><code>compose</code></td><td>A supported Compose file with services</td><td>Podman or Docker</td></tr>
</tbody>
</table>
<h2>Native isolation</h2>
<p>Native applications run as user <code>lithium-&lt;id&gt;</code> with systemd hardening: <code>NoNewPrivileges</code>, <code>ProtectSystem</code>, <code>ProtectHome</code>, <code>PrivateTmp</code>, a restricted address family set and cgroup limits. This is process and resource isolation, not a container security boundary.</p>
<h2>Containers</h2>
<p>Container builds use rootless Podman or Docker. The Docker socket is not mounted into untrusted builds. Containers run without root.</p>
<h2>Build detection</h2>
<p><code>lithium build detect &lt;path&gt;</code> inspects manifests and lockfiles for Node.js, Python, Go, Rust, PHP, Ruby, Java, .NET and static sites, selects the package manager from the lockfile and reports warnings. Detection is advisory; commands can always be set in the application or in <code>lithium.toml</code>.</p>`,
  },
  {
    slug: 'domains',
    title: 'Domains and HTTPS',
    summary: 'Route domains to applications with Caddy and automatic TLS.',
    body: `
<p>Domains are managed by Caddy. Enable the integration with <code>[caddy] enabled = true</code> in the Lithium configuration and install Caddy on the host.</p>
<h2>Add a domain</h2>
<ol>
<li>Create an A or AAAA DNS record that points to the server.</li>
<li>Allow inbound TCP ports 80 and 443 through the firewall.</li>
<li>Open the application's <strong>Domains</strong> tab and add the hostname and backend port.</li>
<li>Deploy the application. Lithium validates the generated Caddy configuration, writes it atomically and reloads Caddy through its admin API.</li>
</ol>
<h2>What Lithium does not claim</h2>
<p>Caddy obtains and renews certificates through ACME. Lithium does not report a certificate as issued when DNS or ACME validation fails. When the integration is disabled, domains are stored but not served.</p>`,
  },
  {
    slug: 'git-webhooks',
    title: 'Git webhooks',
    summary: 'Trigger deployments from GitHub, Gitea and GitLab push events.',
    body: `
<p>Each application has a webhook URL and a signing secret on its overview page.</p>
<h2>Endpoints</h2>
<pre><code>POST /webhooks/&lt;application-id&gt;</code></pre>
<h2>Verification</h2>
<ul>
<li><strong>GitHub</strong>: <code>X-Hub-Signature-256</code> HMAC-SHA256 of the raw request body.</li>
<li><strong>Gitea</strong>: <code>X-Gitea-Signature</code> HMAC-SHA256.</li>
<li><strong>GitLab</strong>: <code>X-Gitlab-Token</code> shared secret.</li>
</ul>
<p>Signatures are compared in constant time over the unmodified raw body. Delivery IDs are deduplicated so a replayed request is ignored. Only push events for the configured branch trigger a deployment.</p>
<h2>Setup</h2>
<ol>
<li>Open the application overview and copy the URL and signing secret.</li>
<li>In GitHub, Gitea or GitLab add a webhook with content type <code>application/json</code> and push events.</li>
<li>Push to the branch to trigger a deployment.</li>
</ol>
<p>Rotate the secret from the dashboard if it leaks. The old secret stops working immediately.</p>`,
  },
  {
    slug: 'backup-and-restore',
    title: 'Backup and restore',
    summary: 'Consistent backups for SQLite and PostgreSQL and verified restore.',
    body: `
<h2>Create a backup</h2>
<pre><code>lithium backup create</code></pre>
<p>SQLite backups are consistent copies created with <code>VACUUM INTO</code>. PostgreSQL backups are logical snapshots with a schema version, row counts and a SHA-256 checksum. Files are written to the backup directory with owner-only permissions.</p>
<h2>Restore</h2>
<pre><code>sudo systemctl stop lithiumd
lithium backup restore &lt;file&gt; --yes
sudo systemctl start lithiumd</code></pre>
<p>Restore verifies the checksum and row counts before changing data. A tampered or truncated backup is rejected. Snapshot files can be restored into either backend.</p>
<h2>Move between SQLite and PostgreSQL</h2>
<pre><code>lithium db status
lithium db migrate --to postgres --url-file /root/pg-url --switch --yes
lithium db migrate --to sqlite --sqlite-path /var/lib/lithium/lithium.db --switch --yes</code></pre>
<p>Migration checks that the daemon is stopped, takes a pre-migration backup, copies data in one transaction, verifies checksums and counts, and optionally updates the configuration. The source database is not modified.</p>`,
  },
  {
    slug: 'security',
    title: 'Security',
    summary: 'Trust boundaries, authentication, secrets and build isolation.',
    body: `
<h2>Trust boundaries</h2>
<ul>
<li><code>lithiumd</code> runs unprivileged. It never performs privileged operations directly.</li>
<li><code>lithium-privd</code> runs as root, listens on a Unix socket, verifies the peer UID (SO_PEERCRED) and accepts only a fixed allowlist of operations with a protocol version check and 2 MiB frame limit.</li>
<li>Each native application runs as its own unprivileged user with systemd hardening and cgroup limits.</li>
<li>Builds run as the unprivileged daemon user, never as root.</li>
</ul>
<h2>Authentication</h2>
<ul>
<li>Single administrator account. Passwords are hashed with Argon2id.</li>
<li>Server-side sessions in HTTP-only cookies; set <code>cookie_secure = true</code> behind HTTPS.</li>
<li>All state-changing browser requests require a CSRF token bound to the session.</li>
<li>The CLI uses a bearer token stored in <code>/run/lithium/cli.token</code> with mode 0600, readable only by root and the service user.</li>
</ul>
<h2>Secrets</h2>
<ul>
<li>Secret environment variables are never returned by the API or HTML after saving.</li>
<li>Database credentials are read from a file or environment variable, never from command arguments, and are redacted in logs and errors.</li>
</ul>
<h2>Reporting a vulnerability</h2>
<p>Please report security issues privately as described in <code>SECURITY.md</code> in the repository.</p>`,
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting',
    summary: 'Common failures and how to diagnose them.',
    body: `
<h2>Deployment failed</h2>
<p>Open the deployment log. Most failures come from a missing build command, a wrong start command, or the process not listening on the configured port. Check the health path and port.</p>
<h2>Privileged helper unreachable</h2>
<pre><code>systemctl status lithium-privd.socket lithium-privd.service
lithium doctor</code></pre>
<p>Confirm the socket exists in <code>/run/lithium</code> and that the daemon user is allowed by the helper. Deployments and start/stop need the helper; browsing still works without it.</p>
<h2>Static application returns no page</h2>
<p>Static applications are served by Caddy. Enable the integration and confirm the domain points at this server.</p>
<h2>Cannot reach the dashboard</h2>
<p>The dashboard binds to <code>127.0.0.1:8080</code> by default. Use an SSH tunnel or put a TLS reverse proxy in front and set <code>allow_public_bind</code> and <code>cookie_secure</code>.</p>
<h2>Database problems</h2>
<pre><code>lithium db status
systemctl status lithiumd</code></pre>
<p>Check the URL file permissions for PostgreSQL and that the server is reachable. The daemon retries the initial connection with backoff and logs the redacted URL.</p>`,
  },
  {
    slug: 'faq',
    title: 'FAQ',
    summary: 'Short answers to common questions.',
    body: `
<h3>Does Lithium require Docker?</h3>
<p>No. Native and static deployments work on a plain systemd host. Containers are optional and used only by the Dockerfile, Compose and Railpack strategies.</p>
<h3>Does Lithium need Node.js or Python?</h3>
<p>No. Lithium itself is written in Rust. Toolchains are needed only by applications that use them.</p>
<h3>Which database should I use?</h3>
<p>SQLite is the lightweight default for a single server. PostgreSQL is supported for larger installations or existing infrastructure. You can move between them with <code>lithium db migrate</code>.</p>
<h3>Is there a zero-downtime switch?</h3>
<p>Static applications behind Caddy switch without downtime. Native applications restart and have a short interruption.</p>
<h3>How do webhooks stay secure?</h3>
<p>Requests are verified with HMAC-SHA256 (GitHub, Gitea) or a shared token (GitLab) over the raw body, compared in constant time, with delivery deduplication and branch filtering.</p>
<h3>Can I deploy a private repository?</h3>
<p>Yes. Use an SSH URL with a deploy key for the <code>lithiumd</code> user, or an HTTPS URL with credentials in a credential helper. Do not put tokens in the repository URL.</p>
<h3>Is there a hosted version?</h3>
<p>No. Lithium is self-hosted. You run it on your own server.</p>`,
  },
];

export const docSlugs = docs.map((d) => d.slug);
