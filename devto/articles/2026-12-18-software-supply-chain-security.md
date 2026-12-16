# Software Supply Chain Security: A Practical Guide to Dependencies, SBOMs, and Builds

Modern software is assembled from far more than the code in its main repository. Applications depend on libraries, build tools, container images, actions, package registries, and services maintained by other teams. This ecosystem makes software development faster, but it also means that a weakness in one component can affect many projects.

Supply-chain security is not a promise that every dependency is perfect. It is a set of practices that help a team understand what it uses, update it safely, verify how artifacts were produced, and respond when new information changes the risk.

## Know what is in the product

Start with an inventory of direct dependencies: packages the project names itself. Then identify transitive dependencies—packages brought in by those direct dependencies. Lockfiles help make the resolved versions visible and reproducible, but they need to be committed and updated intentionally.

A software bill of materials, or SBOM, is a machine-readable list of components in a software artifact. It can help answer questions such as whether a project uses a library affected by a newly announced vulnerability. An SBOM is not a security certificate: it does not prove that the components are safe, that the inventory is complete, or that the build used only those components.

Generate the inventory close to the build that produces the artifact. Record which artifact it describes, its version, and when it was created. If a team publishes several platforms or variants, keep the inventories associated with the exact releases rather than assuming one list represents every package.

## Update dependencies deliberately

Leaving dependencies untouched is not a neutral choice. Vulnerabilities accumulate, support ends, and old versions can become difficult to upgrade. At the same time, blindly accepting every update can break builds or change application behavior.

A workable process is to review updates regularly, prioritize security fixes and end-of-life components, and run tests before release. Pinning exact versions and using lockfiles can make builds more repeatable. Pinning is not a substitute for updates; it gives the team a known starting point that can be changed through review.

When a scanner reports a vulnerability, confirm the affected package and version, determine whether the code path is included in the product, and check whether a supported fix exists. Exposure matters, but it should not be used to dismiss every issue. A feature that appears unused today may become reachable through a later change, and a vulnerable dependency may affect build or deployment systems in addition to the running application.

Prefer maintained projects with clear release practices, security advisories, and a way to report problems. Consider the health of the maintainer community and the project’s dependency tree. A familiar name is not a guarantee of quality, and a small package can be important if it handles authentication, parsing, cryptography, or installation.

## Protect the build process

The build pipeline has access to source code and sometimes to signing keys, deployment credentials, or package publishing rights. Treat it as a production system. Give each job only the permissions it needs, separate build and release steps when practical, and avoid using long-lived credentials if short-lived identity-based credentials are available.

Review third-party workflow actions and build plugins as dependencies. Pin them to trusted versions or immutable references where the platform supports it, and update them through review. Avoid giving an untrusted pull request access to secrets. Keep the runners current and isolate jobs that handle release credentials from jobs that run code supplied by contributors.

Build provenance records how an artifact was produced: the source revision, builder, process, and relevant inputs. Provenance can help consumers verify that a release came from the expected project and workflow. It is most useful when the process itself is protected and the provenance is stored or signed in a way that cannot be casually rewritten after a release.

## Scan for known problems, then investigate

Dependency and container scanners compare package information against vulnerability databases. They are valuable for triage, but their output needs context. A scanner can report an issue that is not reachable in your configuration, miss an issue due to incomplete package metadata, or suggest an upgrade that is incompatible.

Assign ownership to findings. A ticket without an owner and due date tends to become permanent noise. Use severity, exposure, availability of a fix, and business impact to set a response priority. Record why a team accepted a risk temporarily and when that decision will be reviewed.

Do not treat a clean scan as proof that a release is secure. Scanners generally cannot establish whether the application’s business logic is correct, whether access controls are appropriate, or whether the inventory captures every build-time input.

## Respond when a dependency is compromised

When a maintainer reports a compromised release or a vulnerability becomes widely relevant, first identify affected products and versions from the SBOMs, lockfiles, and build records. Preserve the relevant artifacts and logs. Determine whether the component was included in deployed software, build tooling, or both.

Follow the vendor or maintainer’s advice, upgrade to a verified fixed version, rebuild from a trusted source, and deploy through the normal release process. If there is evidence that a publishing or build credential may have been exposed, rotate it and review the actions performed with it. Communicate clearly with users if their risk or required action changes.

Prepare this process before it is urgent. Keep contacts for critical dependencies, know where release artifacts and provenance are stored, and practice finding a package version across a representative set of products.

## A manageable starting plan

1. Commit and review lockfiles.
2. Generate an SBOM for each release artifact.
3. Assign owners to dependency updates and scanner findings.
4. Protect build credentials and limit workflow permissions.
5. Record source revision and build details for releases.
6. Practice identifying affected releases from a package name and version.

Supply-chain security works best as part of normal engineering rather than as a final gate. The aim is to make the components and processes behind a release understandable, repeatable, and recoverable when something goes wrong.

## Further reading

- [OpenSSF Best Practices](https://www.bestpractices.dev/)
- [SLSA supply-chain security framework](https://slsa.dev/)
- [CycloneDX SBOM standard](https://cyclonedx.org/)
