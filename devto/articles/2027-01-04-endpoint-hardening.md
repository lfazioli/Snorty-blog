# Endpoint Hardening Basics: A Repeatable Workstation Checklist

Workstations hold credentials, customer information, source code, and access to business services. A laptop that is lost, outdated, or running unnecessary software can become an easy path into other systems. Endpoint hardening is the process of reducing that risk while keeping the device usable for its owner.

There is no universal configuration that fits every computer. A developer, a finance employee, and a shared kiosk have different needs. Start with a baseline, document justified exceptions, and test changes before applying them broadly.

## Maintain a reliable inventory

Record which devices are in use, who owns them, what operating system they run, and whether they receive security updates. Include virtual machines and shared devices where they can access important systems. Retire devices that no longer receive vendor security updates or cannot meet the organization’s baseline.

Inventory should be updated when equipment is issued, reassigned, repaired, or returned. If a device is lost, the team needs to know which accounts it could access and how to revoke sessions or credentials.

## Keep software current

Enable supported automatic updates for the operating system and commonly used applications. Browsers, document viewers, communication clients, and remote-access software are especially important because they process external content or provide connectivity.

Define a process for updates that need testing. Critical fixes should have a shorter path than routine feature updates, but teams should still understand the potential impact. Track devices that fail to update and assign someone to resolve the issue rather than assuming that a policy setting means compliance.

Remove software that is no longer needed. Fewer applications reduce the number of components to maintain and make it easier to recognize unexpected changes. Restrict software installation to appropriate users, while providing a documented way to request legitimate tools.

## Protect accounts and local data

Use individual user accounts and avoid routine work from an administrator account. Require strong sign-in protection and configure automatic screen locking. Where the platform supports it, use a hardware-backed security feature for credentials and protect recovery options.

Enable full-disk encryption on portable devices. Confirm that recovery keys are stored in an approved, access-controlled location and that the organization can recover data when an employee is unavailable. Encryption at rest helps if a powered-off device is lost, but it does not protect data from malware running in an authenticated session.

Back up important work using an approved service. Decide which files are covered, how long they are retained, and how restoration works. Avoid treating a synced folder as a complete backup if accidental deletion or ransomware can synchronize changes everywhere.

## Reduce attack surface

Disable services and remote access features that are not required. Restrict local network sharing and firewall rules to the business need. If remote administration is necessary, require strong authentication, keep it updated, and limit who can connect.

Use endpoint protection appropriate to the operating system and risk. Confirm that it is enabled, receiving updates, and reporting health. Alerts should go to a person or team who knows how to triage them. Installing an agent without reviewing its status or response process creates a false sense of coverage.

Standardize browser and email settings. Block or warn on risky downloads where appropriate, keep extensions limited to approved uses, and avoid granting broad permissions to browser add-ons. Users should know how to report suspicious files or messages without opening them to investigate.

## Monitor with care

Endpoint telemetry can help detect unusual activity and investigate incidents, but it should be proportionate. Explain what data is collected, who can access it, and how long it is retained. Restrict access to detailed records and avoid collecting personal activity unrelated to security.

Test alert delivery and response. If an endpoint reports malware or a device disappears, identify who isolates it, who contacts the user, and how credentials are revoked. Preserve evidence where needed, but do not delay containment when there is an immediate risk.

## A practical baseline review

- Device has an assigned owner and supported operating system.
- Security updates install on a defined schedule.
- Full-disk encryption and screen lock are enabled.
- Everyday work does not require local administrator privileges.
- Firewall and endpoint protection are active and monitored.
- Unneeded software, services, and remote access are removed.
- Recovery keys, backups, and device-loss procedures are tested.
- Exceptions have an owner, reason, and review date.

Automate checks where possible, then investigate devices that fall outside the baseline. A report that says “noncompliant” is only useful if someone can understand the cause and help fix it.

## Make hardening sustainable

Introduce changes in stages. Test common workflows, provide support instructions, and measure how many devices remain out of compliance. When a control blocks legitimate work, determine whether the baseline needs refinement or the application needs a safer configuration.

Endpoint hardening is not a one-time checklist. New software, threats, and job requirements change the risk. A clear baseline, working update process, and tested response plan make it easier to protect devices without relying on every user to become a security specialist.

## Further reading

- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)
- [CISA Secure Our World](https://www.cisa.gov/secure-our-world)
