# Project Working Rules

- Proxy port numbers must come only from environment configuration; never hardcode them in source or configuration.
- Configure required Vite `server.allowedHosts` entries through environment configuration; do not hardcode hostnames or disable host checking globally.
- Do not use vulnerability-severity modules.
- Before reporting deployment work as ready, run `npm install`, `npm run build`, and `npm start`, then verify the app is live with its environment configuration. If a command is unavailable or cannot run, report that rather than claiming verification.