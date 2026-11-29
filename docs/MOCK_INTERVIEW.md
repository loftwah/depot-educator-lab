# Mock interview: Dean × Depot

**TL;DR:** Lead with the useful thing a developer can do after watching. Show engineering judgement, acknowledge the production skills still being developed, and explain a reliable way to deliver from Australia. The ambitious content system supports the work; the first deliverable is a small lesson someone else can replay.

These are **proposed first-person answers for Dean to edit and rehearse**, based on his stated experience and this lab's public research. They are not a transcript, company answers, accepted employment terms or a prediction of an offer. Confidence percentages rate the recommended interview approach, not the likelihood of being hired.

**Start a rehearsal:** choose five rounds, answer aloud before reading the draft, then replace any sentence that does not sound like you. Aim for roughly 30–60 seconds per opening answer; use the follow-up to go deeper. Do not recite every implementation detail in one response.

**Navigation:** [questions to ask Depot](QUESTIONS_FOR_DEPOT.md) · [working agreement proposal](WORKING_AGREEMENT.md) · [ten quick Decisions](INTERVIEW_DECISIONS.md) · [portfolio boundaries](PORTFOLIO.md) · [30/60/90 plan](ROADMAP.md) · [longer-term choices](SUCCESS_HORIZONS.md).

## 1. “Tell me about yourself.”

**A/B/C approaches:** A — lead with the infrastructure career. B — lead with music and creative interests. C — connect engineering judgement and creative work through one developer outcome.

**Suggested pick: C — 96% confidence.** The connection makes the career move understandable without implying that creative enthusiasm substitutes for production skill.

**Draft answer — say it in your own words:**

> I'm Dean, an engineer based in Melbourne. Most of my experience is hands-on engineering, including working with a US team at SchoolStatus. I also have experience in music production and social media. Those have taught me to listen for pace and sound, and think about what gets someone from a short piece to something useful. The two Depot films were my first two videos in this particular style. I want to get better at making the technical story easy to follow and giving someone an example they can run themselves.

**Likely follow-up:** “Why move from engineering into education?”

**Useful follow-up line:** “I'd still be using engineering judgement every day: choosing a real problem, reproducing it and explaining the trade-offs. The output changes, but the need to be technically accountable stays.”

**Evidence / unknown:** Dean's stated SchoolStatus, music-production and social-media experience; [two-film index](PORTFOLIO.md). No measured audience or adoption outcome is claimed.

## 2. “Why Depot, and what do you think we want?”

**A/B/C approaches:** A — discuss the role and public product thesis. B — pitch a creative channel immediately. C — lead with a large platform proposal.

**Suggested pick: A — 97% confidence.** Understand the job first, then offer a distinctive treatment. The creative references are Dean's interpretation, not Depot's stated brief.

**Draft answer:**

> My read is that you want someone who can make serious developer infrastructure clear, interesting and useful, and help engineers contribute without asking them to become full-time producers. The opportunity I see is the time between writing code and having evidence you trust. Creatively, I think of the pace of Fireship with the musical care of Monstercat, grounded in real developer work. That's my proposed direction, rather than something I'm assuming you've asked for. I'd like a short to earn attention, lead to a working example, and make the next useful Depot action obvious. I'd ask which audience and action matter most before choosing the series.

**Likely follow-up:** “Which part of Depot would you start with?”

**Useful follow-up line:** “Working-tree CI is my current proof candidate. I'd change that choice if a more urgent customer bottleneck gives us a better first lesson.”

**Evidence / unknown:** The [role](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70) and [CI thesis](https://depot.dev/blog/ci-is-changing) support the educational and workflow focus. Priority audience, creative taste and activation goal need Depot's answer.

## 3. “What would you do in your first 30 days?”

**A/B/C approaches:** A — commit to a broad publishing quota immediately. B — agree one customer task, produce its proof and pilot a contributor handoff. C — spend the month building production tooling.

**Suggested pick: B — 98% confidence.** It produces something inspectable and reveals the real constraints before scaling.

**Draft answer:**

> I'd agree the audience, the first successful action and who reviews the work. Then I'd reproduce one small problem in an approved demo environment and make a complete lesson: real proof, a runnable example, clear limits and a useful next step. I'd ask another developer to replay it independently. My proposal is the first package in review by working day ten and two by day thirty, including an engineer handoff. They bring the problem, rough take and commit; I own production. That's the starting hypothesis. By days 60 and 90 I'd test whether four and six cumulative packages are useful and realistic. We'd agree scope and evidence against actual access and reviewer capacity, record effort and adjust commitments together.

**Likely follow-up:** “Why not promise a higher publishing volume?”

**Useful follow-up line:** “Two is a proposed starting cadence, not a ceiling. I'd establish what good and repeatable means, then use the actual production and review effort to make a reliable commitment.”

**Evidence / unknown:** [P0 plan](P0_PROOF.md), [roadmap](ROADMAP.md) and [handoff template](../templates/engineer-handoff.md). Approval turnaround, account access and numerical targets are unconfirmed dependencies.

## 4. “How should we measure your success?”

**A/B/C approaches:** A — count videos and impressions. B — make one revenue number the sole measure. C — agree a small scorecard for output quality, learner action and production effort.

**Suggested pick: C — 98% confidence.** It combines accountability with a fair view of dependencies and evidence quality.

**Draft answer:**

> I work best with clear expectations I can evaluate against while I'm doing the work. I'd like us to agree what a good 30 and 90 days look like, including the trade-off between depth and cadence. I'd track whether the example works independently, whether viewers reach and understand the proof, and whether they complete the customer action we've agreed. I'd also track production and engineer time. Some of those need baselines first, and adoption depends on more than my edit. A short regular review would let us change priorities explicitly. I want direct feedback early, rather than finding out at the end of a quarter that we were scoring different things.

**Likely follow-up:** “What if we need you to move faster?”

**Useful follow-up line:** “Let's choose what to reduce: scope, polish, number of formats or a lower-priority topic. I'd keep factual checks and the useful example intact.”

**Evidence / unknown:** [Measurement definitions](MEASUREMENT.md). The scorecard, review frequency, baselines and targets are proposals, not existing Depot KPIs.

## 5. “Your benchmark shows no speed improvement. What do you publish?”

**A/B/C approaches:** A — report the result with conditions and investigate the bottleneck. B — narrow the question and run a newly registered comparison. C — stop the speed story and teach a different demonstrated benefit.

**Suggested pick: A first — 99% confidence.** B or C can follow an honest result; neither should erase the first attempt.

**Draft answer:**

> First I'd check whether the comparison is valid: same workload, comparable hardware, exact versions and observable cache conditions. I'd separate queue time from execution and keep the failed attempts. If there isn't a speed improvement, I wouldn't manufacture one. That may tell us the workload is bottlenecked somewhere else, or that the benefit is consistency or a simpler workflow, which would need its own evidence. A useful lesson can say who benefits, under which conditions, and who should leave their setup alone. I'd rather earn trust with a bounded result than spend that trust on a headline the example can't support.

**Likely follow-up:** “Is that too cautious for marketing?”

**Useful follow-up line:** “We can make the story decisive and entertaining without making the claim broader than the result. The conditions are part of what makes the recommendation useful.”

**Evidence / unknown:** [Benchmark contract](MEASUREMENT.md), [customer map](CUSTOMER_MAP.md), [Depot's CI cost discussion](https://depot.dev/blog/reducing-the-cost-of-ci). This lab has local fixture evidence; a remote Depot performance comparison remains unverified.

## 6. “Your engineering experience is stronger than your video portfolio. Why should we hire you?”

**A/B/C approaches:** A — emphasise engineering and leave craft implicit. B — acknowledge the craft gap and show the next concrete improvement. C — position AI tooling as a complete answer to production experience.

**Suggested pick: B — 96% confidence.** A credible growth plan needs observable work and feedback, not a claim that software removes the learning curve.

**Draft answer:**

> That's a fair distinction. I bring engineering judgement about what makes a check, diagnosis or handoff useful, plus production instincts from music and experience packaging work for social media. These were my first two videos in this style. Presenting, interviewing, editing and technical-video judgement are skills I want to improve through practice and direct feedback. I'd like feedback on the opening, pacing, sound and whether the proof is easy to follow, then make a focused revision and compare it. My next proof is deliberately small and uncut. If the lesson doesn't survive that, more effects won't solve the underlying problem.

**Likely follow-up:** “What feedback would you most want from us?”

**Useful follow-up line:** “Show me one piece that meets your bar and tell me why. Then tell me which weakness in my work would matter most in this role.”

**Evidence / unknown:** [Portfolio](PORTFOLIO.md). No independent craft score, play-through review or successful audience response is invented here.

## 7. “How would you use AI in our content?”

**A/B/C approaches:** A — agree allowed uses by medium and retain accountable human judgement. B — use it only for back-office administration. C — propose a fully synthetic presentation style as the default.

**Suggested pick: A — 97% confidence.** It makes Dean's intended tool use explicit while respecting editorial standards and format-specific approvals.

**Draft answer:**

> I expect AI to be part of how I work, so I'd want to discuss that clearly rather than discover a mismatch later. My default proof is my real face or voice and real terminal footage. AI can help with production options, alternate cuts, captions, diagrams and approved pickups. I'd still own the argument, check the sources and review what the viewer actually sees and hears. I'd want your rules for each format, especially written work, generated graphics, likeness and synthetic voice. I can work within an agreed policy; I wouldn't assume that permission for captions also approves an avatar or generated company copy.

**Likely follow-up:** “What if a format needs to be entirely human-authored?”

**Useful follow-up line:** “I'd respect that boundary and agree which supporting production tasks remain appropriate. If useful AI assistance were excluded everywhere, I'd want us to discuss whether the working approach fits on both sides.”

**Evidence / unknown:** [Andrea's editorial article](https://depot.dev/blog/what-technical-writers-do-at-startups) and the [role](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70). Human-written blog policy does not establish the rules for every video or graphic. Tool entitlement, input rights and approved uses remain unknown.

## 8. “Are you here to make content or build another App Composer?”

**A/B/C approaches:** A — port the personal platform. B — avoid tooling entirely. C — deliver content first and develop a Depot-owned workflow where measured friction justifies it.

**Suggested pick: C — 98% confidence.** It keeps the ambition and makes its cost answerable to the role's purpose.

**Draft answer:**

> I'd make the lessons first. I also want to make my own work easy to manage. My manager should be able to see what's agreed, what's ready to review and where I need a decision in the tools you already use. An engineer should be able to leave me a problem, rough take and commit, and get an exact cut back to review. I'd own the finished work and use approved AI and automation for repetitive tasks. I'd agree a small time budget for tooling and only propose a wider rollout if we can show it saves people time or reduces rework.

**Likely follow-up:** “What would the eventual system do?”

**Useful follow-up line:** “Connect reusable media, social crops, SEO pages and distribution receipts to the same approved revision; offer the same service through the UI, REST and MCP. Agents propose, owners publish. Clef can compare edits, but it cannot establish whether a claim is true.”

**Evidence / unknown:** [System proposal](SYSTEM.md), [transfer audit](TRANSFER_AUDIT.md). This is a capability wishlist, not an existing Depot platform or permission to transfer personal code, integrations or data.

## 9. “What access do you need? How would you handle keys and feature flags?”

**A/B/C approaches:** A — request broad internal access for convenience. B — start with ordinary user capabilities and approved isolated demo accounts. C — rely only on static product screenshots.

**Suggested pick: B — 99% confidence.** It supports authentic customer paths while keeping destructive authority out of routine production work.

**Draft answer:**

> I'd start with the permissions a normal user needs to complete the lesson, in an approved demo organisation with synthetic data. I don't need production administration or release keys to make a convincing tutorial. If I need a preview feature, I'd ask the owner to enable it for the specific demo account, with an expiry and a way to turn it off. For credentials, I'd use your approved secret store and integration process, with the smallest useful scope. Keys shouldn't end up in the repository, prompts or footage. I'd want an explicit map of what I can do independently, what needs review and who handles an accidental exposure.

**Likely follow-up:** “What about social publishing and automation?”

**Useful follow-up line:** “Separate draft creation from publication. Use approved scoped service identities where available, protect the release action, and check revocation and duplicate-request behaviour before connecting a real destination.”

**Evidence / unknown:** These are proposed boundaries in [AGENTS.md](../AGENTS.md) and [SYSTEM.md](SYSTEM.md), not a description of Depot's internal security policy. Actual secret manager, flag ownership, identity system and allowed scopes must come from Depot.

## 10. “Can you work effectively from Australia?”

**A/B/C approaches:** A — promise availability whenever anyone needs it. B — propose written handoffs, clear response expectations and scheduled useful overlap. C — assume a completely meeting-free arrangement.

**Suggested pick: B — 99% confidence.** It makes reliability concrete and avoids a schedule that cannot be sustained.

**Draft answer:**

> Yes, I've worked with a US team at SchoolStatus from Australia. Written handoffs first, then a morning or evening catch-up when it actually helps, is a familiar way of working for me. I'm also a full-time single parent, and remote work is what makes a reliable routine possible. I'd like us to agree the meetings that matter, the response expectations and the overlap, rather than leave availability vague. I can attend things in person where I'm able to, with enough notice. I already raised this with you because Australia is outside the advertised regions. I'd like to confirm whether I can be based in Melbourne, where the people I'd work with are, and what live meetings you need.

**Likely follow-up:** “Would you attend US-time meetings or an offsite?”

**Useful follow-up line:** “I'd work through the actual schedule and dates with you. I can discuss planned morning or evening overlap on shifted hours, and travel when practical with notice. I'd be clear about what I can commit to.”

**Evidence / unknown:** Dean's stated experience and circumstances; [careers](https://depot.dev/careers). Australia is absent from the advertised regions in the researched listing. Employment arrangements, travel frequency and recurring meeting requirements are unresolved. See the proposed [working agreement](WORKING_AGREEMENT.md).

## 11. “How would you get busy engineers to contribute?”

**A/B/C approaches:** A — ask engineers for finished scripts and edited recordings. B — take a bounded rough handoff and own production. C — write every technical explanation without contributor review.

**Suggested pick: B — 98% confidence.** It reduces preparation burden while preserving the engineer's insight and technical review.

**Draft answer:**

> I'd ask for the problem, a rough take and the exact commit, plus the caveat they most want preserved. They don't need to perform like a presenter. I can help turn the explanation into a clear story, handle capture and editing, and bring back a focused technical review with the relevant timecodes. I'd make it easy to say, “that line is wrong” or “show this part of the log.” Then I'd measure how much engineer time the process actually took and ask whether they'd do it again. If our process needs constant chasing or repeated full rewatches, that's a production problem for me to improve.

**Likely follow-up:** “How much time would you ask for?”

**Useful follow-up line:** “The lab proposes a 15-minute handoff experiment. I'd measure the real time and change the process; I wouldn't shorten necessary technical review just to hit that number.”

**Evidence / unknown:** [Role remit](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70), [handoff template](../templates/engineer-handoff.md) and [production measures](MEASUREMENT.md). Contributor capacity and management support need agreement.

## 12. “What happens when you disagree with an editor or engineer?”

**A/B/C approaches:** A — resolve everything through a group meeting. B — separate factual, editorial and preference questions, then ask the right owner. C — treat the latest comment as final regardless of authority or revision.

**Suggested pick: B — 98% confidence.** It gives disagreements a clear route and retains the evidence behind the decision.

**Draft answer:**

> I'd first make sure we're disagreeing about the same thing and the same cut. If it's a factual question, we go back to the source or reproduce the behaviour. If it's about clarity or taste, I'd explain the audience and the trade-off, and offer a focused alternative. I'd keep feedback attached to the revision and timecode so we don't lose the original concern. We should know who makes the final editorial call. If a published claim turns out to be materially wrong, I'd raise it promptly, agree the correction or withdrawal with the owner, and make sure every affected version is covered.

**Likely follow-up:** “What if the correction makes the video less exciting?”

**Useful follow-up line:** “Then I'd improve the storytelling around the true claim. An exciting wrong explanation creates more work for the viewer and the team.”

**Evidence / unknown:** [Evidence and approval contract](SYSTEM.md), [freshness and correction measures](MEASUREMENT.md). Depot's escalation route and final decision owners are not known.

## 13. “How would you grow reach and turn it into product use?”

**A/B/C approaches:** A — maximise posting volume. B — start from real developer questions and connect each format to a measurable next action. C — build an analytics platform before publishing anything.

**Suggested pick: B — 97% confidence.** It connects search, social and product education without pretending that attribution is perfect.

**Draft answer:**

> I'd start with the questions people are already trying to answer: why a job waits, why a cache misses, or how to test an uncommitted change. Each lesson would have a useful page, runnable example, clear title and transcript, with social cuts and graphics that make sense on their own. I'd automate the repeatable packaging once the workflow is approved, and keep publication tied to a reviewed revision. For measurement, I'd separate attention, reaching the proof, trying the example and the agreed product action. If we only have clicks, I'll call them clicks. I'd use direct replay sessions where analytics can't tell us why someone got stuck.

**Likely follow-up:** “Would you automate social posting?”

**Useful follow-up line:** “Yes, within an approved publishing lane, with scoped accounts, previews, a reliable receipt and a way to stop or correct it. I'd start with draft automation so we can inspect the output first.”

**Evidence / unknown:** [Customer map](CUSTOMER_MAP.md), [measurement definitions](MEASUREMENT.md), [system proposal](SYSTEM.md). Existing analytics, consent requirements, channel ownership and attribution windows need confirmation; no current funnel or engagement result is claimed.

## 14. “Tell us about something that did not work, and what you learnt.”

**A/B/C approaches:** A — invent a polished career incident. B — discuss a real, bounded portfolio limitation and the corrective work. C — select a verified workplace example Dean supplies before rehearsing.

**Suggested pick: B for this pack; C when a specific example is available — 96% confidence.** A real limitation is usable now. A past behavioural question should ultimately use an event Dean can substantiate.

**Draft answer:**

> A concrete weakness in my current portfolio is that the creative story is further along than the independently replayed proof. Part One has a local pass–fail–pass fixture, with official Depot material shown separately. Part Two includes real Composer Share footage, but the wider rollout is illustrative. I can't present either as a measured Depot or customer outcome. The next step I've defined is smaller: an uncut fail-and-fix with exact versions, receipts and a path another person can run. That makes the gap actionable. The lesson for me is to decide what the viewer can verify before I spend more time on the edit.

**Likely follow-up:** “What have you already changed?”

**Useful follow-up line:** “The lab now has a runnable local fixture, explicit claim boundaries and a concrete replay plan. Human independent replay and the remote proof are still outstanding.”

**Evidence / unknown:** [Portfolio](PORTFOLIO.md) and [P0 state](P0_PROOF.md). This is a current limitation and corrective plan, not a fabricated story of a completed turnaround. **Before a behavioural interview:** add one real work example with situation, your action, observed result and what you would change; exclude confidential details and unsupported numbers.

## 15. “What would you bring from your own projects, and who would own the work?”

**A/B/C approaches:** A — assume the personal code, accounts and media can all be transferred. B — bring general skills and independently reusable ideas, then agree specific rights and ownership. C — avoid discussing prior work altogether.

**Suggested pick: B — 99% confidence.** It preserves the useful experience without creating uncertainty about employer IP, personal projects or confidential material.

**Draft answer:**

> I'd bring the things I've learnt about evidence, feedback, media production and useful tooling. I wouldn't assume my personal platform, every dependency or every asset can just become company infrastructure. I'd want clear written boundaries for pre-existing projects, new work, approved reuse and public portfolio material. A Depot-native system should serve Depot's needs and have an ownership and maintenance model you're comfortable with. We can use public patterns, build a focused implementation and review any proposed code transfer separately. The same applies to music and brand work: it's a creative option to assess, with rights and approval settled before a release.

**Likely follow-up:** “Would you keep working on personal projects?”

**Useful follow-up line:** “I'd like to agree that boundary clearly: personal time, equipment, overlapping ideas, confidentiality and what can be shown publicly. I'd rather resolve it upfront than leave either side guessing.”

**Evidence / unknown:** Dean's independent lab brief, [transfer audit](TRANSFER_AUDIT.md) and [existing-work map](EXISTING_WORK_FIT.md). App Composer can supply the first real developer story, Media Studio the production/provenance pattern, and Prints/Foilbury later focused lessons. Employment IP terms, approved reuse, brand permissions, outside-work policy and portfolio permissions remain unknown; this answer does not interpret a contract.

Use the [package definition](EDUCATIONAL_PACKAGE.md) for the deliverable discussion and the [work operating system example](EDUCATOR_STUDIO.md#workflow-example-one-depot-ci-lesson) to walk through an async handoff.

## After the rehearsal: make a decision, not a script

Score each opening answer **0–2** for directly answering, truthful evidence, natural delivery and a useful next step. This is coaching, not a hiring score. Keep the best plain sentence and remove anything Dean would never actually say.

Use real feedback when it arrives. Record the round, answer revision, original feedback, accepted change and one missing piece of evidence in the [decision template](../templates/decision.md) in the agreed private location. Practise the follow-up without reading the draft. If an answer depends on an unresolved employer question, ask it rather than strengthening the claim.

**Next action for Dean:** choose the five rounds that feel least comfortable, edit their draft answers, and bring the [top eight questions](QUESTIONS_FOR_DEPOT.md#the-eight-questions-to-prioritise) to the conversation. **Next action for a reviewer:** identify one answer that sounds convincing, one that sounds over-prepared, and one claim that needs better evidence.
