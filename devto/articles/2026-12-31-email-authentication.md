# Email Authentication in Practice: SPF, DKIM, and DMARC

Email is easy to spoof because the visible sender address is not, by itself, proof of who sent a message. SPF, DKIM, and DMARC are domain-level mechanisms that help receiving systems evaluate whether mail is authorized and whether it aligns with the domain shown to the recipient.

They are often described as a single setup task. In practice, reliable email authentication is a change-management process: find every legitimate sender, publish accurate DNS records, monitor results, and tighten enforcement gradually.

## SPF: which senders may use the domain?

Sender Policy Framework (SPF) lets a domain publish which mail servers are authorized to send messages using that domain in the SMTP envelope. Receiving systems compare the sending server with the domain’s SPF policy.

SPF is not a list of every tool that sends email on behalf of a company in a general sense. Each service needs to be evaluated against the actual envelope domain it uses. A product may send as a vendor domain, a subdomain, or the organization’s domain, and the DNS record must match that behavior.

An SPF record has a DNS lookup limit. Adding many providers or nested includes can exceed it and cause a permanent error. Avoid creating multiple SPF TXT records for the same name. Inventory senders, remove retired services, and keep the policy as small as practical. A broad “allow all” ending defeats the purpose of the record.

## DKIM: can the message be verified?

DomainKeys Identified Mail (DKIM) adds a cryptographic signature to messages. The sending system signs selected headers and the message body with a private key. The receiving system retrieves the corresponding public key from DNS and verifies that the signed content has not changed in transit.

Each sending service needs a signing key and a selector, which identifies the key’s DNS record. Use the vendor’s documented process, protect access to the private key, and plan how to rotate it. If a provider cannot sign with your organization’s domain, determine whether that message stream is necessary before granting it a place in your mail setup.

DKIM does not prove that the content is safe or that the sender’s account was not compromised. It provides evidence that a message was signed by a domain-associated key and remained intact in the signed portions.

## DMARC: alignment and policy

Domain-based Message Authentication, Reporting, and Conformance (DMARC) builds on SPF and DKIM. It checks whether an authenticated domain aligns with the domain in the visible From address. A message can pass SPF or DKIM and still fail DMARC alignment if the domains do not match according to the policy’s alignment mode.

DMARC also lets domain owners publish a policy: monitor without requesting a disposition, ask receivers to quarantine failures, or request rejection. A policy can apply to the primary domain and, separately, subdomains. The `rua` reporting address receives aggregate reports from participating mail providers. Protect that mailbox or reporting service because reports can contain operational detail about mail flows.

Begin with a monitoring policy. Review aggregate reports to identify legitimate senders that are missing SPF or DKIM alignment. Reports are not a complete view of every message on the internet, so combine them with a sender inventory and test messages from critical systems.

## A safe rollout plan

**1. Inventory every sender.** Include employee mail, customer support, billing, marketing, password resets, monitoring alerts, ticketing systems, and third-party applications. Ask owners to confirm whether each system is still used.

**2. Authenticate one stream at a time.** Configure SPF and DKIM according to each provider’s instructions. Send test messages to accounts at multiple providers and inspect authentication results in the received headers.

**3. Publish DMARC monitoring.** Start with a policy that collects reports without rejecting mail. Verify report processing and review a representative period that includes normal business cycles.

**4. Fix alignment issues.** Update provider settings to use a domain or subdomain you control. Remove obsolete senders and investigate unexpected sources rather than adding them automatically.

**5. Increase enforcement gradually.** Move toward quarantine and then rejection when the data supports it. Consider a staged percentage rollout if your provider supports it. Keep a rollback plan for legitimate mail streams that were not discovered in the inventory.

## Common mistakes

Publishing a strict DMARC policy before finding all senders can block invoices, support responses, or account notifications. Adding every sender to SPF without checking the lookup limit creates a fragile record. Treating a successful DKIM signature as proof of message safety confuses authentication with content trust. Ignoring reports after turning on monitoring wastes the best opportunity to find configuration gaps.

Another common mistake is relying on DNS alone. Records can be technically correct while an application uses a different From domain or signs with a vendor domain. Test actual messages and review the receiving system’s results, not just the published TXT record.

## Ongoing maintenance

Assign an owner to the domain’s mail configuration. Review senders when applications are added or retired, rotate keys on a defined schedule, and monitor DNS changes. Document why each provider is authorized and where its policy is configured.

SPF, DKIM, and DMARC do not stop phishing from compromised accounts, lookalike domains, or malicious content sent through an authorized service. They do make domain impersonation harder and give receivers better signals. A gradual rollout, accurate sender inventory, and continued review turn those signals into a dependable layer of email defense.

## Further reading

- [Google: Email sender guidelines](https://support.google.com/a/answer/81126)
- [DMARC.org: Overview](https://dmarc.org/overview/)
