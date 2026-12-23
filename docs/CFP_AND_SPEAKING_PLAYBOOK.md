# Preparing a technical talk

Edition 1 · 23 December 2026 UTC · [Speaker kit #85](https://github.com/loftwah/depot-educator-lab/issues/85) · [Developer Adventures #83](https://github.com/loftwah/depot-educator-lab/issues/83) · [Academy #49](https://github.com/loftwah/depot-educator-lab/issues/49)

Start with a result someone can reproduce. In the [classroom exercise](speaker-exercise.md), a fix makes Fern's count perfect while quietly losing Moss's click. Ask the room to predict both numbers. Someone who's seen retries at work can explain the consequence without seeing a slide.

## Choose the evidence

The [source records](../templates/speaker-review.json) have working topics. Every speaker field awaits its author. Try these from the repository root against [the pinned fixture](https://github.com/loftwah/depot-educator-lab/tree/0fdd44751717331249350ee812b80d5e7f6565e7/examples/linkarooie-academy). Node 22.23.4 and Python 3.13 worked offline.

| ID | Arguments after `node examples/linkarooie-academy/replay.cjs` | What to show |
| --- | --- | --- |
| ci | `ci logical` | Two for Fern and one for Moss. Use both failing decisions in the exercise. |
| provider | `provider pilot` | Synthetic median falls from 10 to 7.5 minutes while the cost per verified change rises from US$2.00 to $2.10. Ask what would end the pilot. |
| bi | `bi grain` | A report shows three clicks for two distinct events. Check which rows the measure counts before changing access. |

Compare two abstract fragments for teaching purposes. “A deep dive into reliable systems” leaves the listener guessing. “Predict both customers’ totals, then test the retry that makes one of them disappear” gives the reviewer an action and a way to check it. A proposal needs the speaker's own words, personal experience and account of what surprised them.

## Rehearse the click exercise

Run `python3 scripts/speaker_review.py --cues 10` to see the plan. Add `--rehearse` to start a local stopwatch and press Enter at each transition to see how far ahead or behind you are. Each start below is minutes from the start of the slot, including questions. Give the audience quiet prediction time. Keep the final question even if the terminal fails. Use the paper version on the exercise page.

| Slot | Predict | Show overcount | Repair | New input | Questions | What changes |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 0 | 1 | 2 | 3 | 4 | Use the two drawn boxes. Skip the architecture slide. |
| 10 | 0 | 1 | 3 | 6 | 8 | Run the failed and repaired choices. Ask which second tenant is missing. |
| 30 | 0 | 3 | 9 | 18 | 25 | Pairs propose a key. Compare global and per-tenant results. Cut the pair discussion first. |
| 45 | 0 | 4 | 14 | 26 | 37 | Draw the consumer transaction. Ask how concurrent retries could break a check followed by a write. Drop this extension first. |

Show the first input on one slide. Keep both customer totals visible beside the terminal. Ask the audience to explain the invariant on a changed input. Record actual time at each cue, missed words, unreadable output and the cut to make. Repeat at speaking pace. Passing a fixture does not time a human rehearsal.

## Compare the actual forms

Source check on 23 December 2026 UTC. Prioritise a suitable remote slot, then Melbourne, then wider Australia, New Zealand and APAC. The remote example comes first, followed by three Melbourne calls. None establishes permission to use writing assistance, record or reuse footage. Recheck the rules and accepted programme before drafting. If assistance is forbidden, keep it out of that proposal.

* [Conf42 Software Factory](https://www.conf42.com/softwarefactory2027) · [official call](https://cfp.ninja/e/conf42-softwarefactory-2027). Online on 18 February 2027. The listed close is 21 January at 23:59 UTC, or 10:59 am on 22 January in Melbourne. Try the duplicate-click demonstration for engineers responsible for delivery checks. The form requires GitHub login. Confirm duration, fields, recording and reuse before selecting a cut.
* [GDG Melbourne](https://gdgmelbourne.com/) · [talk form](https://docs.google.com/forms/d/e/1FAIpQLSdGipvclOWZtegDeqvVxf1f44oZkdjKywkHjftDVP8oJnrsig/viewform). Rolling local meetup. No closing date displayed. The first page requires email, name, talk or panel selection and **Travel assistance required?**. LinkedIn is optional. The public form definition shows required **Talk Title** and **Talk length** for talks. Choose 10 or 30 minutes including questions. Description, Target Audience, Links, mentoring, audience questions and availability are optional. No word cap verified. No answers entered.
* [Melbourne Data Saturday](https://sessionize.com/melbourne-data-saturday-2027/) · in person 10 April 2027. Listed close 30 January 2027 at noon AEDT. Shorter sessions and table talks are encouraged. Try the BI case at a table. Confirm the slot, dataset format and whether attendees bring laptops.
* [Cloud Native Melbourne](https://sessionize.com/cloud-native-melbourne/) · vendor-neutral practitioner talks, 5–10 or 20–40 minutes. The detailed call lists 9 November 2027 at 11:59 pm AEDT while a heading says finished. Confirm the date. The synthetic queue exercise lacks the real operating evidence this audience requests. Hold it.

Both Sessionize pages stop at login. Required fields, limits, recording terms and later questions are unknown. Never infer them from a different event.

## Review pack and private worksheet

Run `python3 scripts/speaker_review.py --review gdg` for the [#85 board](https://github.com/loftwah/depot-educator-lab/issues/85). Keep its JSON with the private opportunity record. The ten-minute click exercise fits the stated duration. The form also needs the travel choice. Who pays? Which slot can the speaker attend? Is mentoring useful? Contact, assistance and travel details belong with the speaker. The public directory and Academy export receive nothing.

Use the same call ID in each board update. Keep the previous review and compare by field before replacing any decision. For example, from a checkout with an existing private .lab-runs folder, run the following once per new revision. The shell refuses to overwrite a prior record.

```sh
(umask 077; set -C; python3 scripts/speaker_review.py --review remote > .lab-runs/remote-r1.json)
```

The row contains event source, local and UTC deadlines, format, topic, required approval and unresolved questions. A private review can update the speaker’s plan. It cannot register a speaker or send the form.

Use the [author worksheet](../templates/speaker-worksheet.json) for the full record. Keep the worksheet outside Git in private storage. Use `--worksheet /path/to/local.json` with the matching review. The tool counts words and characters without echoing copy, flags missing fields and never submits or approves anything. A source check expires locally after seven days. A shorter organiser deadline wins.

```json
{"call":"gdg","revision":1,"title":"","summary":"","abstract":"","outline":"","takeaways":"","story":"","bio":"","affiliation":false,"funding":false,"privacy":false,"policy":false,"rights":false,"authorship":false}
```

Keep an accompanying private history. For every field record the author, origin, date, approved revision, destination and approval scope. Include alternate titles, 50/100/150/250-word versions when requested, audience level, prerequisites, track, language, format, speaker experience, approved bio, co-speaker consent, personal story, three to five outcomes, references, diagrams, demo revision and prior delivery links. Separate reviewer notes on originality, fit and delivery risks from public copy. Check exact organiser limits, disclosure, affiliations, simultaneous submissions and licensing. Never truncate. Replace changed text only after author review.

Dean writes the core material and decides whether to submit. Record dated transitions with owner, revision, field differences and evidence. Discovery leads to qualification, author work and Dean's review. Only Dean submits manually and records a receipt. Track accepted, rejected or waitlisted outcomes separately. Follow delivery with a retrospective. Stop on unknown policy, incomplete rights or a stale form. Rank usefulness, event fit, originality, clarity, experience, evidence, logistics and cost by explained strengths and gaps. A strong demo cannot clear a missing consent.

## After acceptance

| Check | Who confirms | Before committing |
| --- | --- | --- |
| Venue and access | Organiser | Ticket, accessible route, captions, moderator, AV, recording and reuse terms |
| Travel | Speaker and funding owner | Written fare and hotel caps, booking owner, receipts, reimbursement date, insurance and visa needs |
| Contract | Speaker and organiser | Honorarium, cancellation, affiliation approval if applicable and permitted reuse |

Test the mic, adapter, projector contrast and rear-row code size. For remote delivery check captions, screen sharing and a backup connection. Agree a handover with the moderator. Pack the offline example and a permitted backup recording. Arrive early. Finish with questions and the changed input. Afterwards record the result, wrong answers, feedback, reviewer reasons, follow-up invitations, recording rights and the next revision. Recheck permissions before reuse.
