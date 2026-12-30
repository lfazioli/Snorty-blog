# Incident Response Tabletop Exercises: Test Your Plan Before an Alert

An incident response plan can look complete on paper and still fail when people need to use it. Contact details may be outdated, approval paths unclear, or technical teams unsure who can isolate a system. A tabletop exercise lets a team practice decisions in a low-risk setting before a real incident adds pressure.

A tabletop is a guided discussion, not a live attack simulation. It should test communication, roles, and decision-making without touching production systems or exposing real sensitive data.

## Choose a focused objective

Do not try to simulate every kind of incident in one meeting. Pick a scenario that tests an important capability: a compromised employee account, an unavailable public service, suspicious cloud activity, or a lost laptop. The scenario should be plausible for the organization and small enough to discuss in the available time.

Write one or two objectives. For example: “Can the team revoke access quickly and preserve useful evidence?” or “Do decision-makers know who approves customer notifications?” A clear objective makes it possible to learn from the exercise rather than simply tell an interesting story.

## Invite the people who make decisions

Include representatives from security or IT, application operations, communications, legal or privacy where relevant, and a business owner. A small organization may have one person covering several roles. Identify backups for critical responsibilities, especially if one person is unavailable.

Tell participants the format and expected time. Avoid surprising them with a high-pressure role-play. The goal is to find gaps in the process, not to evaluate individuals or assign blame.

## Prepare a safe scenario

Use fictional names, systems, and data. Create a short timeline of injects—new pieces of information introduced during the discussion. Keep each inject realistic and connected to the objective. For example, a suspicious sign-in may be followed by a report that a customer-facing integration is also affected.

Do not use real credentials, production logs, malware, or actual personal information. If participants need to inspect a document, prepare a sanitized example. Make it clear that nobody should run commands or change live systems during the tabletop.

## Facilitate the discussion

Start with the situation and ask participants what they would do next. Avoid immediately suggesting the “right” response. Ask:

- Who owns the next decision?
- What facts do you need before acting?
- How would you contain the issue safely?
- Who must be informed, and through which channel?
- What evidence should be preserved?
- What would change the decision?

Introduce new information gradually. A good exercise includes uncertainty: the first report may be incomplete, or a containment action may affect service availability. Encourage participants to say what they do not know and how they would find out.

Record decisions, questions, and dependencies. Separate a process gap from an individual knowledge gap. If a participant does not know a phone number, the solution may be a maintained contact list—not a lecture.

## Test communication and authority

Many incidents become harder because teams do not know who can declare an incident, authorize containment, or notify customers. Make decision rights explicit. A technical responder may need authority to disable a compromised account immediately, while customer notifications may require legal or executive review.

Test out-of-band communication. If email or the primary identity provider is unavailable, can the response team contact each other? Keep emergency contact methods protected and verify them periodically. Do not put secret recovery codes in a broadly shared runbook.

Discuss what to tell affected people. Prepare factual, approved templates, but avoid promising a cause or scope before evidence supports it. Clear communication should distinguish confirmed facts, current uncertainty, and next update timing.

## Turn findings into improvements

End with a short debrief. Ask what worked, what was confusing, what information was missing, and which assumption proved false. Capture a small number of prioritized actions with an owner and due date.

Useful outputs might include an updated contact list, a clearer authority matrix, a tested account-revocation procedure, or a way to export audit logs. Avoid generating a long list of vague tasks. Check that improvements are completed and update the incident plan accordingly.

## Repeat at the right cadence

Run an exercise after major organizational changes, new systems, or significant incidents, and on a regular schedule. Rotate scenarios so the team practices different capabilities. A later exercise can validate whether previously identified actions improved response.

Measure readiness through observable outcomes: time to identify the incident lead, ability to revoke access, availability of required logs, or clarity of notification decisions. The metric should help improve the process, not create pressure to hide uncertainty.

Tabletop exercises work because they reveal the human and operational details that a document cannot prove. Keep them safe, focused, and blameless; then turn what you learn into changes people can actually use.

## Further reading

- [CISA Tabletop Exercise Packages](https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages)
- [NIST Computer Security Incident Handling Guide](https://csrc.nist.gov/pubs/sp/800/61/r2/final)
