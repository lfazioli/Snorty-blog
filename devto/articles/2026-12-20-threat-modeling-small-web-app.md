# Threat Modeling a Small Web App: A Practical STRIDE Walkthrough

Threat modeling is a structured way to ask what could go wrong before a feature reaches production. It is not a prediction that every imaginable attack will happen, and it does not require a large security team. A short conversation around a diagram can reveal assumptions about accounts, data, and trust boundaries that ordinary feature planning misses.

This walkthrough uses a small web application with sign-in, a database, and an administrator dashboard. The goal is to help a team identify defensive design improvements without turning the exercise into a guide for attacking real systems.

## Begin with scope and assets

Choose one feature or data flow. “Secure the whole internet” is too broad; “how a user signs in and changes their email address” is a useful starting point. Write down what the feature is meant to do, who uses it, and which systems it touches.

List assets that matter: account credentials, session state, private user data, administrator actions, source code, and the availability of the service. Add business context. A public profile and a private recovery token should not receive the same protection simply because both are stored in the same database.

Identify the actors and components: visitor, authenticated user, administrator, browser, application server, identity provider, database, email provider, and logging service. Then sketch the main data flows between them. The diagram can be a whiteboard or a few boxes in a document; its value comes from being understood, not from using a particular modeling tool.

## Mark trust boundaries

A trust boundary is where data or authority crosses between components with different assumptions. Examples include a browser-to-server request, a server-to-database query, a third-party identity callback, and an administrator action.

For each crossing, ask what the receiving component verifies. Does the server check the identity, or only trust a value supplied by the browser? Is a role decision made from a trusted session or from a submitted form field? Is external data validated before it is stored or displayed?

Trust boundaries make hidden assumptions visible. A developer may know that a dashboard button is only shown to administrators, but the server still needs to enforce the same authorization decision. The browser controls its own requests; interface visibility is not an access-control boundary.

## Use STRIDE as a prompt list

STRIDE groups threat questions into six categories. It is a checklist for discussion, not a scorecard that must produce a finding in every category.

- **Spoofing:** Can an action be attributed to the wrong identity? Review authentication, session handling, and service identities.
- **Tampering:** Can data or a security setting be changed without approval? Review authorization, validation, and integrity checks.
- **Repudiation:** Can a sensitive action occur without a useful audit record? Consider protected logs and timestamps.
- **Information disclosure:** Could private data reach an unintended user, log, error page, or third-party service?
- **Denial of service:** Could an expensive or unbounded operation disrupt the feature for legitimate users?
- **Elevation of privilege:** Could a user gain capabilities beyond their assigned role?

For each concern, describe a realistic scenario in one or two sentences. Avoid vague statements such as “hackers could access the database.” A clearer scenario is: “A user changes a record identifier in a request and receives another user’s private record because the server checks sign-in but not record ownership.”

## Turn scenarios into design decisions

A threat model is useful only if it changes a design, test, or operational decision. For every scenario, record the asset, the trust boundary, the expected impact, and the mitigation. Then assign an owner and decide how you will verify the mitigation.

For the example above, a server-side ownership check may be the required control. A focused test should create two users and verify that one cannot access the other’s record. For an administrator role change, the control might include reauthentication, a precise authorization rule, and an audit event. For denial-of-service concerns, it may be a request limit or a bounded workload rather than a complex new platform.

Prefer controls that address the design root cause. A warning banner may help users notice a suspicious action, but it does not replace authorization. A log may help investigate a problem, but it does not stop unauthorized data access. Mark whether a control prevents, detects, or helps recover from a problem so the team does not mistake one for another.

## Prioritize without pretending to be exact

Not every scenario deserves the same effort. Consider how sensitive the asset is, who could reach the feature, what the likely impact would be, and how difficult the issue would be to detect or recover from. Keep the reasoning visible; a simple high/medium/low ranking with a sentence is often more useful than a precise-looking score with no explanation.

Account for existing controls, but verify that they actually apply. “We use HTTPS” protects data in transit but does not prevent an authenticated user from reading someone else’s record. “We have backups” supports recovery but does not keep a compromised account from exporting data.

If a risk is accepted temporarily, record who accepted it, why, and when it will be reviewed. Unowned risks tend to disappear from view while remaining in the product.

## Keep the exercise small and repeatable

A first threat-modeling session can be 30 minutes. Invite the developer, product owner, and someone responsible for operations or support. Ask what data is important, what must remain available, and which unusual actions would be hard to explain after an incident.

Capture only the useful output: a simple diagram, a short list of scenarios, decisions, owners, and tests. Revisit it when authentication changes, a new external integration is added, data becomes more sensitive, or a feature is exposed to a new audience.

Threat models should evolve with the application. A diagram created before a feature exists is an assumption; a model reviewed after implementation can be checked against the actual code and deployment.

## A starter template

For each feature, record:

1. Purpose, users, and sensitive assets.
2. Components and data flows.
3. Trust boundaries and security assumptions.
4. Plausible scenarios from the STRIDE prompts.
5. Mitigations, tests, and operational checks.
6. Risk owner and review date for unresolved concerns.

The strongest outcome is not a perfect diagram. It is a team that can explain why a control exists, how it is tested, and what evidence would show that it needs improvement.

## Further reading

- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [Microsoft Threat Modeling Tool](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool)
