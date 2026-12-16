# Secure API Design: A Defensive Checklist for Authentication, Authorization, and Data

An API can be technically available and still be unsafe to use. Security depends on what the server allows each identity to do, what data crosses the boundary, and how the service behaves when requests are invalid or unusually frequent.

This guide covers design practices for teams building APIs they own. It focuses on controls that reduce common mistakes and make behavior easier to test and operate.

## Authentication answers “who?”

Authentication establishes the identity associated with a request. Use a well-maintained identity provider or framework where practical, and follow its guidance for token validation, session lifetime, and key rotation. Do not build a custom authentication protocol because the existing one looks complex.

Treat tokens and session identifiers as secrets. Send them only over HTTPS, avoid putting them in URLs, and do not write them to logs. Set expiration and revocation behavior that fits the risk of the service. When signing keys or client secrets change, know how old credentials are invalidated and how the change is rolled out.

For browser-based applications, understand the protections and tradeoffs of cookies, tokens, and cross-site request forgery controls. Store credentials using platform-recommended mechanisms and do not expose long-lived tokens to scripts unless the architecture requires it and has been reviewed.

## Authorization answers “what can they do?”

A valid identity does not automatically have permission to access every resource. Check authorization on the server for every operation, using the authenticated identity and the specific resource. Do not rely on a hidden button, a route name, or a user-supplied role field to protect sensitive actions.

Keep authorization decisions close to the data operation. For example, a query that loads a record for an account should also enforce that the requesting identity is allowed to see that record. Tests should include two ordinary users and verify that one cannot access or change the other’s data by changing an identifier.

Use explicit permission checks for administrative actions, exports, deletion, and changes to account recovery or billing. Default to denying access when a permission is missing or cannot be evaluated. Review role changes as carefully as code changes because they can increase access across many features.

## Validate inputs and constrain outputs

Treat every request parameter, header, uploaded file, and body as untrusted. Validate types, lengths, formats, and allowed values before using them. Prefer allowlists for fields and enumerations. Reject unexpected properties instead of silently accepting them, particularly for account or administrative records.

Use parameterized database queries and avoid building query language from user input. Encode data appropriately when returning it to HTML or another interpreter. Validation is not a substitute for output encoding; the same value may be safe in one context and unsafe in another.

Return only the fields a client needs. A database record can contain internal notes, recovery metadata, or other sensitive values that should never appear in a public response. Use response models or serializers that explicitly select fields rather than returning entire database objects.

## Make abuse expensive without blocking legitimate users

Set request size limits, timeouts, pagination bounds, and concurrency controls. Expensive exports or searches should have quotas or asynchronous processing where appropriate. Apply rate limits to sign-in, password recovery, account creation, and other sensitive operations, while providing a safe path for legitimate users who are temporarily limited.

Rate limits should consider the service architecture. A limit stored only in one application process may not apply across multiple instances. Avoid revealing whether a specific account exists in recovery responses; use a consistent message and similar timing where practical.

Monitor availability and error rates. An alert should identify a service impact, not merely report that a request was rejected. Protect rate-limit and abuse controls from being disabled accidentally, and test them in a non-production environment.

## Use safe error and logging behavior

Clients need useful errors, but internal stack traces, database details, secret values, and deployment paths should not be sent in responses. Return a stable error code and a clear next step where possible. Keep diagnostic detail in protected logs, with secrets and unnecessary personal data removed.

Use a request ID to connect a client-visible error with the corresponding server events. Log important security outcomes—such as denied privileged changes—without logging the credentials or full private payload that triggered them. Define who can access API logs and how long they are retained.

Do not treat every error as a client mistake. Timeouts, dependency failures, and server bugs should be visible to operators and should not be converted into a misleading success response. Make failures explicit so monitoring and clients can react correctly.

## Protect the full request path

Use HTTPS for public and internal connections where supported. Apply appropriate cross-origin rules instead of allowing every origin by default. Keep API keys out of browser code and public repositories; client-side code cannot keep a secret from the person who receives it.

For webhooks, verify authenticity using the provider’s documented signature mechanism, check timestamps or replay protections where supported, and process events idempotently. Do not trust a webhook merely because it arrived at an obscure URL.

Store secrets in a managed secret store, restrict access to the workloads that need them, and rotate exposed credentials. Keep development, staging, and production credentials separate so a test environment cannot accidentally access production data.

## Test security requirements explicitly

Turn authorization and data-minimization rules into tests. Check unauthenticated access, a user accessing another user’s record, ordinary roles attempting administrative actions, malformed inputs, oversized requests, and unexpected error conditions.

Use code review to identify where identity, permissions, and sensitive data cross a boundary. Static analysis and dependency scanners can help find known patterns, but they do not prove that the correct user can access only the correct resource.

Document which endpoints process personal data, how long that data is needed, and which systems receive it. Include a plan for revoking credentials, responding to incidents, and changing API versions without leaving old insecure behavior available indefinitely.

## A practical release gate

Before releasing an endpoint, ask:

1. Is the requester authenticated using a trusted mechanism?
2. Is every action authorized for this identity and resource?
3. Are inputs validated and outputs minimized?
4. Are secrets and personal data absent from URLs and logs?
5. Are size, time, and rate limits appropriate?
6. Can operators see failures without exposing internals?
7. Are the security expectations covered by tests?

Secure API design is less about adding a single “security layer” and more about making the safe behavior explicit at each boundary. Small, testable rules prevent ambiguity and make future changes safer to review.

## Further reading

- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
