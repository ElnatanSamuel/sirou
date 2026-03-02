# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in any Sirou package, please **do not** open a public GitHub issue. Public disclosure before a fix is available puts users at risk.

Instead, please report it privately:

**Email:** [elnatansamuel25@gmail.com](mailto:elnatansamuel25@gmail.com)

Please include:

- A clear description of the vulnerability and its potential impact.
- Steps to reproduce the issue.
- Any proof-of-concept code (if applicable).

We will acknowledge your report within **48 hours** and aim to release a patch within **7 days** for critical issues. We will coordinate a responsible disclosure timeline with you.

## Supported Versions

We actively maintain and provide security patches for the following versions:

| Version | Status                          |
| :------ | :------------------------------ |
| 1.2.x   | ✅ Actively Supported           |
| 1.1.x   | ✅ Security Patches Only        |
| 1.0.x   | ⚠️ End of Life — Please Upgrade |
| < 1.0   | ❌ Unsupported                  |

## Security Considerations for Users

Sirou is a client-side and server-side routing library. The following practices are recommended:

- **Guard all sensitive routes** using the `guards` key in `defineRoutes()` and implement server-side validation. Client-side guards should never be the sole protection for sensitive data.
- **Validate route params** on the server. Sirou provides type safety at the TypeScript level, but runtime validation of params (e.g., with Zod) is recommended for user-facing inputs.
- **Keep Sirou packages updated** to receive the latest security patches.

## Hall of Fame

We are grateful to security researchers who responsibly disclose vulnerabilities. Confirmed reporters will be credited here (with permission).
