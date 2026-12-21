---
name: service-feature-planning
description: Plan or review a service feature by tracing a user's goal and current workflow to the smallest useful change. Use when turning an idea, support issue, or research finding into a feature proposal with observable acceptance criteria.
---

# Plan a service feature

Write a brief that a teammate can use to decide what to build and how to tell whether it helped. Scale the detail to the decision.

1. Identify who needs help, what triggers the need, and what outcome they want. Name other actors when their goals or actions affect completion.
2. Trace what the user does today from the trigger through the point of friction. Include handoffs and workarounds that matter. Label consequential claims as observed behavior, reported experience, or assumptions. Cite the source and scope of the evidence when available. If an assumption could change the proposal, specify a quick way to check it.
3. Propose the smallest change that addresses the friction. Describe what help appears at the moment of need and what the user can do when a likely exception blocks the main path. If the problem itself is uncertain, propose a discovery step before committing to the feature.
4. Give at least one observable acceptance criterion with a starting state, user action, and expected result. Cover a failure or recovery path when it matters. When the rollout decision depends on impact, add an outcome metric with the eligible population, measurement window, and comparison if available. Keep that measure distinct from the pre-release acceptance check.

## Worked example

- **Who, trigger, goal** — A library patron receives a hold pickup email and wants to collect the item before the deadline.
- **Current workflow and friction** — The patron opens the email, signs in to check the deadline, then looks up branch hours. In this fictional scenario, five support tickets ask when a hold expires. The team assumes patrons miss pickups because the deadline is absent from the email. Check the assumption by asking patrons with expired holds what stopped them.
- **Minimum solution** — Add the last pickup date and a link to branch hours to the existing email. If hours are unavailable online, show the branch phone number.
- **Acceptance criterion** — Given a hold with a pickup deadline, when the patron opens the email, they can identify the last pickup date and find branch hours without signing in. If online hours are unavailable, they can find the branch phone number in the email.
- **Outcome metric** — For holds with an email delivered in the first four weeks after rollout, measure the share picked up by the deadline once all deadlines have passed. Compare with holds emailed in the four weeks before rollout.

Open the [research bibliography](references/bibliography.md) when choosing a research method or looking for evidence to cite.
