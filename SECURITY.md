# Security Policy

## Hosting and availability

Ambient Display is a static site hosted on GitHub Pages. It has no application server of its own, so browser JavaScript cannot rate-limit or block traffic before it reaches the hosting platform. Availability incidents and large traffic floods must be handled by the hosting/CDN provider.

Do not claim that an in-app update, JavaScript check, or local setting provides DDoS protection.

## Reporting a security issue

Please report suspected vulnerabilities privately to the repository owner through GitHub's private vulnerability reporting feature, if enabled. Do not publish exploit details, credentials, private data, or proof-of-concept attack traffic in a public issue.

Include:
- A short description of the issue and its impact.
- The affected page or file.
- Safe, minimal steps to reproduce it.
- Browser and version, if relevant.

## Project security practices

- Never commit API keys, passwords, tokens, private calendar links, or other secrets. GitHub Pages files are public.
- Treat all text from settings, URL parameters, remote APIs, and downloaded metadata as untrusted.
- Escape text before inserting it into HTML; prefer `textContent` and DOM methods over `innerHTML`.
- Validate remote update metadata and downloaded files before offering an update.
- Keep third-party dependencies and remote service usage to a minimum.
- Review changes before publishing and keep a known-good commit available for rollback.
- Do not store authentication credentials or sensitive personal information in browser storage.

## Platform limitations

GitHub Pages does not provide project-level server configuration for custom HTTP response headers or application-level rate limiting. A `_headers` file is not a security control on GitHub Pages. If stronger response-header controls, rate limiting, or configurable edge protection are required, use a hosting/proxy service that explicitly supports those features and configure a custom domain correctly.
