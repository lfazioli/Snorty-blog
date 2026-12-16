# Container Security from Build to Runtime: A Practical Checklist

Containers help teams package and deploy software consistently, but a container is not automatically isolated or secure. It still uses a host kernel, depends on an image and its packages, and may receive credentials or permissions at runtime.

A safer container workflow applies controls across the whole lifecycle: source, build, registry, deployment, runtime, and retirement. The aim is to reduce unnecessary exposure and make it possible to understand what is running.

## Begin with a trustworthy image

Choose a maintained base image from a source you trust. Prefer images with a clear release process and a way to receive security updates. A smaller image can reduce the number of packages that need maintenance, but size alone is not a security guarantee.

Pin image versions or digests so a build uses a known starting point. Then update those references through a reviewed process. A pinned but abandoned image may be less safe than a maintained image that receives regular updates.

Avoid copying development tools, test data, or source-control credentials into the final image. Use multi-stage builds when they make it possible to leave compilers and temporary files behind. Keep build contexts small and exclude local secrets with appropriate ignore rules.

## Reduce privileges

Run the application as a non-root user when the software supports it. Drop Linux capabilities that the process does not need, avoid privileged container mode, and use a read-only filesystem where practical. Add writable locations deliberately rather than making the entire filesystem writable for convenience.

Resource limits can protect neighboring workloads from accidental or abusive consumption. Set reasonable CPU, memory, process, and storage limits based on measured needs. Do not assume that a container boundary replaces host security or a properly configured orchestrator.

Restrict network access to the services the application needs. Separate environments and avoid publishing ports that are only used internally. Keep management interfaces and diagnostic endpoints away from public exposure unless there is a specific reviewed requirement.

## Handle secrets outside the image

Never bake passwords, API keys, certificates, or production data into an image layer. Removing a secret in a later layer does not guarantee that it is absent from the earlier layer. Use a secret manager or orchestrator feature to deliver credentials at runtime, and grant each workload access only to the values it needs.

Keep secrets out of build logs and artifacts. Review build steps that download dependencies or run scripts, because they may have access to build credentials. Separate the identity that publishes an image from the identity that deploys it, and limit both to the necessary repositories and environments.

If a credential is accidentally included in an image, treat it as exposed. Revoke or rotate it, identify all images and deployments that contain it, and remove affected artifacts from registries according to the response plan.

## Scan and record what you ship

Scan images and dependencies for known vulnerabilities. Use scan results to identify affected packages, available fixes, and the workloads that use them. A finding is a lead for prioritization; a clean report is not proof that the image contains no weaknesses.

Generate a software bill of materials for important releases and associate it with the image digest. Record the source revision, builder, and build time. This information makes it easier to determine whether a new advisory affects a deployed service.

Protect the registry with authentication, access controls, and retention policies. Prevent untrusted users from overwriting release tags. Where the platform supports it, use signed images or verified provenance and configure deployment systems to accept only approved artifacts.

## Keep runtime behavior observable

Collect enough information to know which image digest is running, where it is deployed, and when it last changed. Alert on unexpected privilege, image, or configuration changes. Send security-relevant events to a protected logging system and avoid including credentials or private payloads.

Use runtime detection tools as supporting controls, not a substitute for a safe build. Test alerts against known-good workloads, assign someone to review them, and document what should happen when a high-confidence event occurs.

Separate development and production workloads. Limit which services can communicate, and avoid giving a container access to the host filesystem or runtime socket unless there is a carefully reviewed reason. Such access can grant control far beyond the application’s normal role.

## Patch through a predictable process

When a base image or package needs an update, rebuild from a trusted source, run tests, scan the new artifact, and deploy using the normal release process. Monitor service behavior after rollout and keep a rollback option. For critical fixes, use a defined expedited process rather than making an undocumented change directly on a production host.

Do not rely only on rebuilding when an image is already running. A deployment needs to replace the old artifact. Confirm that old replicas and unused images are retired according to policy, and verify that the expected digest is active.

Assign ownership for base images and shared build files. A central image can reduce duplicated work, but only if an owner tracks upstream updates and communicates breaking changes to consuming teams.

## A compact container review

- Is the base image maintained and pinned to a known version?
- Does the final image exclude build tools and secrets?
- Does the process run with only the permissions it needs?
- Are network and resource access intentionally limited?
- Are scans and an SBOM tied to the artifact digest?
- Can the team identify and replace every affected deployment?
- Are runtime alerts owned and actionable?

Container security is a repeatable engineering discipline, not a checkbox on an image build. A small, well-documented set of controls can make deployments easier to maintain and incidents easier to scope.

## Further reading

- [NIST Application Container Security Guide](https://csrc.nist.gov/pubs/sp/800/190/final)
- [Docker security documentation](https://docs.docker.com/engine/security/)
