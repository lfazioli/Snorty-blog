# Cloud Security Basics: Applying Least Privilege to People, Services, and Deployments

Cloud platforms make it easy to create resources quickly, but every resource needs an identity that can access it. If those identities receive broader permissions than necessary, a mistake or compromised credential can affect much more than the original task.

Least privilege is the principle of granting only the access needed for a specific job, for a specific period, and in a way that can be reviewed. It is not a one-time policy setting; cloud environments change, teams change, and permissions can accumulate.

## Separate people from workloads

Human users and automated workloads have different needs. A developer may need temporary access to inspect a test environment, while a deployment pipeline needs permission to publish a particular service. Avoid sharing one administrator credential across both cases.

Use individual identities so that important actions can be attributed to a person. Where supported, prefer centralized identity and short-lived sessions over long-lived access keys stored on laptops. For automated jobs, use the platform’s workload identity or role-assumption mechanism rather than a permanent secret copied into configuration.

Make sure access removal is part of offboarding and role changes. Remove old group memberships, revoke sessions when appropriate, rotate credentials that were shared, and check service accounts for abandoned owners. A permission inventory is only useful if someone is responsible for reviewing it.

## Design small, understandable roles

Start from the task: read a specific storage bucket, deploy one application, or review logs for a defined environment. Build a role around that task rather than granting broad access because it is easier to configure.

Separate production and development environments. A build job for a test deployment should not automatically be able to change production data. An application that only needs to read a configuration value should not have permission to delete or rewrite it.

Prefer managed policies or narrowly scoped permissions that are reviewed and documented. Avoid wildcard access when the platform supports specific resources and actions. If broad access is temporarily required for troubleshooting, use an approved, time-limited elevation and record who requested and approved it.

Least privilege does not mean creating hundreds of unmaintainable roles. If permissions become difficult to reason about, group them by job function, resource boundary, and environment. The important test is whether an owner can explain why a role exists and what the consequences would be if it were misused.

## Protect deployment identities

Build and deployment pipelines are powerful because they can change running services. Limit their permissions to the projects and environments they deploy. Keep secrets out of source control, build logs, and artifacts. Prefer short-lived credentials issued to a trusted workflow, and require review for changes to workflows that receive release permissions.

Use separate identities for build, test, and production release where practical. A pull request from an external contributor should not receive the same credentials as a trusted release job. Review the permissions requested by third-party actions and keep those dependencies updated.

Do not assume that a secret is safe just because it is stored in a secret manager. Restrict which workflows can request it, avoid printing it, rotate it if exposure is suspected, and know how its use is audited. When a job no longer needs a credential, remove the permission rather than relying on developers to remember not to use it.

## Protect data and management access

Identify where sensitive data lives and which identities can read, change, or export it. Enforce encryption using platform-supported controls, but remember that encryption does not replace access restrictions. A user with permission to retrieve a decryption key may still access the data.

Protect management accounts with phishing-resistant authentication where available, and maintain carefully controlled recovery options. Use separate administrator accounts for privileged operations if this fits the organization’s identity model. Review emergency or break-glass accounts periodically; they should be monitored and securely stored, not forgotten until an incident.

Network restrictions can reduce exposure but should not be treated as the only boundary. Cloud resources often communicate through service identities and internal networks. Validate identity and permission at the resource, even when a request comes from a familiar network location.

## Log and review privilege changes

Enable the platform’s audit trail for identity, permission, and resource changes. Send high-value events to a destination with access controls and retention. Alert on changes that could materially expand access, such as creation of a new administrator identity or modification of a deployment role.

Review access on a schedule that matches risk. A small project may start with a quarterly review and an additional check after a team change or incident. Confirm that each identity has an owner, remove unused credentials, and investigate permissions that no longer match current responsibilities.

Use tools that show effective access, but verify results with representative tests. Policies can combine in surprising ways. A user may get access from a group, a resource policy, a temporary session, or an inherited role. Understanding the effective permission is more important than reading one policy in isolation.

## Make changes safely

Permission changes can break a service as well as improve security. Apply them first in a test environment, observe application behavior, and provide a rollback plan. When tightening a role, use logs and application documentation to understand which actions the workload legitimately needs. If a permission must remain broad temporarily, create a tracked remediation task with an owner and deadline.

Automate recurring checks where possible: unused credentials, stale accounts, overly broad policies, and public resource exposure. Treat automation findings as prompts for review rather than unquestionable verdicts, especially when tools lack context about the business purpose.

## A starting checklist

- Give people individual identities and remove stale access.
- Use workload identities instead of long-lived deployment keys.
- Separate development and production permissions.
- Scope roles to specific tasks and resources.
- Audit privilege changes and assign review owners.
- Test permission changes and keep a rollback path.

Cloud security improves when access is understandable. A team should be able to answer who can reach a resource, why the access exists, and how it would be removed. That clarity makes both everyday administration and incident response more manageable.

## Further reading

- [AWS IAM security best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [Microsoft Entra identity security](https://learn.microsoft.com/en-us/entra/identity/)
