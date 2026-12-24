# Recover a missing Linkarooie profile

A developer ships a change to the missing-profile screen. The page still builds. A visitor opening an old profile link is now stuck. You own the PR. Which check would tell you whether this person can get back to a working profile?

## Try the keyboard path

This Chromium capture shows the deliberately broken version of the local TanStack fixture at `/profiles/missing-handle`. Inspect it before revealing the next frame. Where should the user's next Tab and Enter take them?

![The broken page displays Profile not found with no recovery link.](../../evidence/linkarooie-browser-20261205/regression-desktop-keyboard-dead-end.png)

<details>
<summary>Inspect the repaired state</summary>

![The repaired missing-profile page offers a Back to the lab link.](../../evidence/linkarooie-browser-20261205/recovery-desktop-keyboard-recovery.png)

Take **Back to the lab**, then **Open the release demo**. The browser replay checks that you reach the known profile and records the event sequence. Tab and Enter should work on desktop; the corresponding links should also work by touch on mobile. A screenshot confirms what appeared. Following the link establishes that the recovery worked.

[Final desktop frame](../../evidence/linkarooie-browser-20261205/recovery-desktop-keyboard-profile.png) · [Mobile recovery frame](../../evidence/linkarooie-browser-20261205/recovery-mobile-touch-recovery.png) · [Capture and hosted check receipt](../../evidence/linkarooie-browser-20261205/receipt.json)

</details>

## Replay the change

Use Node 22.12 or newer, npm and the committed lockfile. From this directory:

```sh
npm ci --ignore-scripts
npm run verify:route
npm run build
npx --no-install playwright install --only-shell chromium
npm run verify:browser
```

The type check catches an unregistered path. The browser check separately exercises the missing-profile recovery link on desktop and mobile. It builds the fault in a scratch copy. Estimate the release impact by explaining what the visitor could do before and after the repair. This is a synthetic routing fixture; its browser captures measure no customer traffic.

**Prompt while reviewing the PR**

```text
Show me the missing-profile screen in the supplied fixture. Ask me to predict both the next keyboard action and its destination. Let me make the call before revealing the working recovery path. Then show me the browser evidence that proves a visitor reached the known profile.
```

## Check a stale profile destination

The [public profile](https://showcase.loftwah.com/) and [Composer view](https://composer.loftwah.com/showcase/) were read-only observations. The repair below uses a disposable local case.

```sh
npm ci
npm run typecheck
npx --no-install playwright install --only-shell chromium
npm run verify:browser -- ./destination-proof destination
```

Vite produces three isolated previews. The seeded link to a previous release typechecks, then fails the actual destination check at 1050 and 390 pixels. The same check accepts the reviewed destination. The transfer changes the other profile link and the browser again rejects the preview. The JSON records exact source, lockfile and built asset hashes for all three. No request leaves the local browser origin during the probe. Remove `destination-proof` to clear the saved evidence and rerun.

![Seeded stale link in the signed-out phone preview](../../evidence/linkarooie-profile-destination/regression-mobile-touch-wrong-link.png)

![Repaired signed-out phone preview](../../evidence/linkarooie-profile-destination/recovery-mobile-touch-profile.png)

[Revision-to-preview receipt](../../evidence/linkarooie-profile-destination/receipt.json) · [Hosting decisions and provider boundaries](../../docs/LINKAROOIE_ACADEMY.md#platform-handoff)

[Replay the same failure in a local Worker and challenge three hosting plans](HANDOVER.md).
