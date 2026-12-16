# Backups That Survive Ransomware: Build a Recovery Plan You Can Prove

A backup is useful only if it can be restored when the original system is unavailable. Ransomware, hardware failure, accidental deletion, and compromised administrator accounts can all affect production data. A backup strategy should protect copies from those same failure paths and give the team a tested way to recover.

The familiar 3-2-1 rule is a starting point: keep three copies of important data, on two types of storage, with one copy off-site. Many teams extend it with one offline or immutable copy and zero errors during a verified restore test. The exact design depends on the system, but the principles are broadly useful.

## Define what recovery means

Start with the business service, not the backup product. Which databases, files, identity systems, configuration, and keys are required to bring the service back? Data without the application configuration or encryption keys may not be usable.

Set a recovery point objective (RPO): how much recent data could the organization afford to lose? Set a recovery time objective (RTO): how long can the service be unavailable? These targets should reflect actual business needs and should be tested. A daily backup may fit a low-change archive but be inadequate for an order system that changes every minute.

Identify dependencies and owners. Recovery may require DNS, identity, network configuration, certificates, deployment artifacts, and a clean environment. Keep the recovery plan available even if the primary collaboration system is unavailable.

## Separate backup access from production access

If a single administrator account can delete both production data and every backup, the backups are not meaningfully protected from account compromise. Use separate identities and access paths for backup administration. Require strong authentication and restrict who can change retention, immutability, or deletion settings.

Use immutable or offline copies where practical. Immutability prevents a protected backup from being altered or deleted during a defined period; it does not prove that the backup is clean or complete. Monitor changes to backup policies and alert on unexpected deletion attempts or gaps in scheduled jobs.

Protect backup encryption keys separately and document how authorized staff can retrieve them during recovery. A key stored only on the system being restored can make the backup unusable. A key stored beside every backup without access controls can make the copy easier to compromise.

## Build a resilient copy strategy

Keep multiple copies in locations that do not share the same administrative credentials or failure domain. A second storage bucket in the same account may protect against a disk failure but not against a compromised account with delete permissions.

Consider offline media or a separate account with restricted write access for high-value systems. Apply retention that supports recovery from delayed discovery; if an attacker is present for weeks before detection, the newest backup may already contain unwanted changes.

Back up configuration as well as data. Store infrastructure definitions, deployment manifests, and recovery documentation in a protected repository. Ensure there is a path to restore identity and access controls without depending on a compromised production environment.

## Verify integrity and completeness

Monitor every scheduled backup job and investigate missing or unusually small backups. Record the date, system, version, and result. Use checksums or platform integrity features where appropriate, and protect the resulting records.

A successful job status does not establish that the backup contains the correct data. Compare representative records, verify that expected files are present, and confirm that backups can be decrypted. Use a separate validation environment so checks do not modify production systems.

Scan restored data for known issues and consider how to avoid reintroducing compromised configuration. Preserve a clean recovery point where possible. If there is an active incident, coordinate the restore with the response team rather than immediately overwriting evidence.

## Practice restoration

Schedule restore tests at a frequency appropriate to the system’s importance. Restore a database to an isolated environment, verify application behavior, and measure how long the process takes. Include both routine recovery and a scenario where the primary account or region is unavailable.

Document the steps as a runbook with owners, required approvals, credentials, dependencies, and verification checks. Keep the instructions concise enough to use under pressure. Note which steps require a vendor, a second administrator, or a business decision.

After each exercise, record what failed or took longer than expected. Update the recovery targets if they are unrealistic, improve the automation, or revise the backup schedule. A test that reveals a gap is useful; an untested assumption is not.

## Plan for ransomware without improvising

If ransomware is suspected, follow the incident response plan and contact the responsible security team. Preserve relevant evidence, isolate affected systems through approved procedures, and avoid connecting backup media to a potentially compromised environment. The safest sequence depends on the incident and system design.

Before restoring, determine a trustworthy recovery point and rebuild into a clean environment where possible. Rotate credentials that may have been exposed and patch the weakness that allowed the incident before returning services to normal. Verify restored data and monitor closely for signs of reinfection or unauthorized access.

Paying a ransom does not guarantee data recovery or prevent future disclosure. Recovery should not depend on negotiating with an attacker. Consult legal, privacy, law-enforcement, and insurance contacts as required by the organization’s policies and local rules.

## A recovery-readiness checklist

- Define RPO and RTO for each important service.
- Protect backup administration with separate identities.
- Keep an offline or immutable copy where appropriate.
- Include configuration, keys, and dependencies in the plan.
- Monitor backup completion and retention changes.
- Test isolated restores and measure recovery time.
- Keep runbooks available outside the production environment.

Backups are not a checkbox; they are a capability that must work under pressure. A modest plan with protected copies, clear owners, and regular restore tests is more valuable than a large backup repository nobody has tried to use.

## Further reading

- [CISA StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
- [NIST Contingency Planning Guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
