# A Compromised Account: A Calm, Practical Plan for the First Hour

Finding out that an account may be compromised is stressful. The first instinct can be to delete messages, wipe a device, or change settings as quickly as possible. Those actions can sometimes remove evidence or make it harder to understand what happened.

A measured response can reduce further access while preserving useful context. This guide is for personal accounts and small teams. Follow your organization’s incident plan when one exists, and contact the relevant provider or security team for high-risk systems.

## 1. Confirm what you know

Write down what raised concern: an unexpected sign-in alert, a message you did not send, a new recovery address, or a security setting that changed. Record the time, account, device, and notification source. Save screenshots or message headers if they may help later, while avoiding sharing them publicly because they can contain private information.

Separate confirmed facts from assumptions. An unfamiliar location in a sign-in alert can be caused by a VPN or mobile network. A password reset email may be a legitimate notification or a phishing attempt. Use the provider’s official app or type its known address yourself rather than following an unexpected link.

If you are responsible for a work account, notify the designated security or IT contact through a trusted channel. Do not investigate alone if the account has access to customer data, production services, payroll, or other sensitive systems.

## 2. Use a clean, trusted device

If the device used to access the account may be infected or shared, use a separate device you trust for recovery. Keep it updated and avoid installing unfamiliar tools during the response. A password change made from a compromised device can expose the new password too.

For a work-managed device, contact the organization’s support team before wiping or reinstalling it. They may need to preserve evidence, check endpoint alerts, or isolate it using approved procedures. Disconnecting a device from a network can be appropriate in some cases, but coordinate when possible so that useful information is not lost.

## 3. Regain control of the account

Open the provider’s official security page and change the password to a new, unique one if the provider recommends it. Use a password manager to create and store it. Do not reuse the previous password or a variation of it on another service.

Review active sessions, trusted devices, recovery email addresses, phone numbers, security keys, and connected applications. Revoke sessions and integrations you do not recognize. If the provider offers a “sign out everywhere” option, understand that it may also sign you out of devices you own.

Enable multi-factor authentication if it is not already enabled. Prefer passkeys or a security key where available, then a reputable authenticator app. Store recovery codes somewhere separate from the account’s primary device. If a security key or phone may be under someone else’s control, remove it only after arranging a safe recovery method.

## 4. Protect connected accounts

Email accounts often control password resets for other services. If the compromised account is your primary email, review forwarding rules, filters, delegated access, app passwords, and recovery options. Remove unfamiliar changes, and then review important accounts that use that inbox for recovery.

Prioritize accounts with financial access, administrator privileges, private data, or the ability to reset other accounts. Change credentials from the trusted device, revoke suspicious sessions, and check recent activity. Do not spend the first hour changing every low-risk password if that delays securing the accounts that control identity and money.

If the account had access to API keys, cloud credentials, or shared secrets, identify and rotate the exposed credentials through the normal owner or administrator process. Revoke old keys; merely creating a new one may leave the old one usable.

## 5. Preserve evidence and look for changes

Save relevant security notifications, timestamps, account activity, and support case numbers. Record what you changed and when. If the provider offers an account activity export, store it securely and share it only with people helping with the response.

Review recent account activity for changes you did not make: new forwarding rules, connected apps, recovery methods, access grants, or sent messages. Do not assume every unfamiliar event is malicious; note uncertainty and ask the provider or security team to help interpret it.

Avoid posting logs, screenshots, recovery links, or personal account details in public forums. If you ask for help, redact email addresses, one-time codes, tokens, and private messages first.

## 6. Tell the right people

If messages were sent from the account, warn affected contacts through another trusted channel. Keep the notice brief: explain that the account may have been accessed, ask recipients not to follow unexpected links, and say when you will provide an update.

For a workplace account, follow the organization’s communication and privacy procedures. The account may contain regulated or customer information, and notification duties depend on the facts and applicable rules. Let the responsible privacy, legal, or security team determine those obligations.

## After the first hour

Once immediate access is under control, keep a simple incident timeline. Check whether the account remains stable, review important connected accounts, and update any password that was reused elsewhere. If the provider confirms unauthorized access, follow its recovery recommendations and keep the case reference.

Think about how access was obtained without blaming yourself. Reused credentials, a fake sign-in page, an exposed recovery email, a stolen device, or an insecure integration each suggest different improvements. A password manager, passkeys, device updates, and careful approval of app permissions can reduce future risk.

## A compact response checklist

- Verify the alert through the provider’s official channel.
- Notify your organization’s response contact if it is a work account.
- Use a trusted device for recovery.
- Change the password and revoke unknown sessions.
- Check recovery methods, forwarding rules, and connected apps.
- Protect other accounts and rotate exposed keys.
- Preserve a timeline and notify affected people safely.

An account incident is not the time to guess or rush through every setting. Focus first on regaining control, removing unauthorized access, and preserving enough evidence to understand the next step.

## Further reading

- [CISA: Secure Our World](https://www.cisa.gov/secure-our-world)
- [NIST Digital Identity Guidelines](https://pages.nist.gov/800-63-4/)
