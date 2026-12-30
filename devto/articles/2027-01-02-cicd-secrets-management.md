# Secrets Management for CI/CD: Keep Credentials Out of Builds

Build and deployment pipelines are software systems with access to source code, packages, cloud resources, and production environments. A leaked pipeline credential can therefore have consequences beyond one repository. Protecting secrets requires more than placing a token in a “secret” settings page: teams must control which jobs can request it, how long it remains valid, and what happens when exposure is suspected.

## Map where credentials are used

List the credentials a pipeline needs and what each one can do. Common examples include package registry tokens, cloud deployment roles, signing keys, test service credentials, and webhook secrets. Record the repository, workflow, environment, owner, scope, and rotation or expiration plan.

Remove credentials that are no longer used. Old tokens often remain because nobody knows whether a build still depends on them. If a credential’s purpose cannot be explained, investigate before preserving it indefinitely. Replace shared credentials with separate identities where practical so events can be attributed and access can be revoked independently.

## Prefer short-lived identity

When a platform supports workload identity or federated credentials, prefer that approach over a long-lived cloud key stored in a repository. The identity provider can issue temporary credentials to a verified workflow based on its repository, branch, environment, or other claims.

Restrict the trust relationship carefully. A credential intended for a protected release should not be available to every pull request. Confirm which claims the provider checks and whether forks, reusable workflows, or branch changes could unexpectedly satisfy them. Use a separate identity for each application or environment where practical.

Temporary credentials still need least privilege. Give a deployment job permission to publish the intended service, not broad administrator rights across the entire account. Separate build, test, and production-release roles when the pipeline’s trust boundaries differ.

## Protect workflow changes

Workflow files are executable configuration. A change to a pipeline can affect which code runs with access to secrets. Require review for changes to release workflows, protect the branches that can deploy, and limit who can approve production environments.

Treat third-party actions, plugins, and build images as dependencies. Pin actions to immutable versions or commit references when appropriate, review their permissions and maintenance, and avoid passing secrets to steps that do not need them. A trusted repository does not make every dependency or pull request equally trusted.

For external contributions, run tests without deployment credentials. If a workflow must publish preview builds, use isolated, low-privilege credentials and prevent previews from accessing production data. Check the platform’s rules for forked pull requests; do not rely on assumptions about whether secrets are exposed.

## Keep secrets out of logs and artifacts

Use the platform’s secret store or a dedicated secret manager, and inject values only into steps that need them. Never write secrets to source files, command-line arguments that are recorded, build artifacts, cache keys, or debug output. Masking helps but is not a security boundary: transformed, split, or encoded values may not be redacted.

Avoid printing environment variables or enabling verbose shell tracing around secret use. Ensure test failures do not dump configuration. Review artifacts and logs for accidental disclosures, restrict access to them, and set retention based on operational need.

If a secret appears in a log or commit, revoke or rotate it first. Removing the visible text does not invalidate a credential already copied by a runner, user, or integration. Then assess access logs and downstream systems for suspicious use.

## Isolate environments

Development, staging, and production should not share powerful credentials. Use separate identities and data, and require explicit approval for production deployment where the risk justifies it. A compromised test workflow should not automatically gain access to customer data or production administration.

Protect production secrets with environment-level policies, trusted branches, and a small set of authorized reviewers. Make sure a change to the workflow cannot silently remove those requirements. Keep recovery and emergency access documented and audited.

## Rotate with a plan

Rotation is easier when credentials have an owner, expiration date, and documented consumer. Prefer automatically rotated or short-lived credentials. For keys that must be long-lived, have a tested process to create a replacement, update consumers, verify success, and revoke the old key.

Do not rotate blindly in a way that causes a service outage. Test the change in a non-production environment, identify all consumers, and keep an approved rollback path that does not re-enable a compromised key.

## A CI/CD secret checklist

- Inventory tokens, keys, and workload identities.
- Use short-lived federation instead of permanent cloud credentials where possible.
- Scope permissions to a single task, repository, and environment.
- Keep secrets away from untrusted pull-request workflows.
- Review workflow and action changes as security-sensitive code.
- Protect logs, caches, artifacts, and deployment approvals.
- Revoke exposed credentials before cleaning up their traces.

The pipeline should be treated as a privileged identity, not just automation. By reducing credential lifetime and scope, separating trust boundaries, and reviewing the code that receives access, teams can make a compromised job less capable of causing damage.

## Further reading

- [GitHub Actions: OpenID Connect](https://docs.github.com/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect)
- [OWASP CI/CD Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)
