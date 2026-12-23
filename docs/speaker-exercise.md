# Can a correct total hide a missing customer?

An exercise for [the speaking guide](CFP_AND_SPEAKING_PLAYBOOK.md). Use it offline from the lab checkout. It needs Node.js 22, a terminal and no account. The customers and events are fictional.

A delivery service can send the same click twice. Fern receives A, A and B. Moss receives A. A click ID belongs to one customer, so Moss's A belongs to Moss. Predict both counts before running anything.

```sh
node examples/linkarooie-academy/replay.cjs ci
node examples/linkarooie-academy/replay.cjs ci all
node examples/linkarooie-academy/replay.cjs ci global
```

The two decisions deliberately exit 1. Which customer's count changed each time? If your monitor only showed Fern, which mistake would you miss?

## Hint

Draw a box for each customer. Cross off repeated letters inside each box. Now add C to Fern. Would counting one click per event type work?

## Check the fix

```sh
node examples/linkarooie-academy/replay.cjs ci logical
node examples/linkarooie-academy/replay.cjs ci logical transfer
```

Count each customer and event ID pair once. Fern gets two and Moss gets one. With C, Fern gets three and Moss keeps one. Explain why a single global set loses data. If the terminal fails, use the two boxes and check against [the original exercise](../academy/linkarooie/units.js). This proves the counting rule on the sample. A production worker still has to handle concurrent deliveries and retries.
