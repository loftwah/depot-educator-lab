"use strict";
const clinic = (() => {
  const revision = "ea60cd53fd197a4c3eb822afe8f5d14baa460b34";
  const repo =
    "https://github.com/loftwah/depot-educator-lab/blob/" + revision + "/";
  const cases = {
    source: {
      question: "You changed app.rb. Will Bundler run again?",
      hint: "Look one line above RUN bundle install. Which files has Docker already copied?",
      answer:
        "Yes. COPY . . takes app.rb into the layer before Bundler. Copy the Gemfile and lockfile first and the next app edit can reuse the install.",
      check: "before-source-edit RAN → after-source-edit CACHED",
      sources: [
        repo + "examples/docker-cache/Dockerfile.before#L5",
        repo + "examples/docker-cache/Dockerfile.after#L5",
        "https://docs.docker.com/build/cache/optimize/",
      ],
    },
    lock: {
      question:
        "Now change Gemfile.lock in the repaired build. Can the install stay cached?",
      hint: "Find the two files that cross the new COPY boundary.",
      answer:
        "No. A changed lockfile can select a different dependency. The install must run again. Moving the lockfile after Bundler would hide that change.",
      check: "after-lock-edit RAN",
      sources: [
        repo + "examples/docker-cache/replay.py",
        repo + "examples/docker-cache/Dockerfile.after#L5",
      ],
    },
    worker: {
      question:
        "Does a Cloudflare Worker have to run in Docker to use a hosted CI runner?",
      hint: "Separate the machine that runs your checks from the service that handles a request.",
      answer:
        "No. A runner can test and build the Worker. Cloudflare still serves it. Keep your local build if it meets your budget. A hosted runner adds setup and possible charges. Compare the same revision before switching.",
      check:
        "Compare pnpm build on the same input. A passing build grants no deployment access.",
      sources: [
        repo + "docs/COMPOSER_BUILD_COMPARISON.md",
        "https://github.com/loftwah/depot-educator-lab/issues/10",
        "https://developers.cloudflare.com/workers/ci-cd/external-cicd/",
      ],
    },
    unknown: {
      question: "Can my private runner use this untested integration?",
      hint: "Check which runner, network and account the receipt actually covered.",
      answer:
        "Unknown. This package has no private runner receipt. Check the linked provider guidance, then request a scoped, non-deploying test on a disposable fixture.",
      check: "Hold the change until the test has a result and a cost.",
      sources: [
        "https://depot.dev/docs/ai-at-depot",
        repo + "docs/COMPOSER_BUILD_COMPARISON.md",
      ],
    },
  };
  const fingerprints = {
    bdf13620bfd5006e58faf729d3fa4f1cf350f54dded1614ca45ca4f4f158302c: "before",
    "6220b3bbec022e5b0ce8375c76f3dfc97daaca3ce2a21fb91fd5a829a1edee6e": "after",
  };
  function review({ lesson, step, digest }) {
    if (
      !Object.hasOwn(cases, lesson) ||
      !["hint", "explain", "proposal", "pack"].includes(step)
    )
      throw Error("Choose a listed lesson and action.");
    const c = cases[lesson];
    const scope =
      digest && Object.hasOwn(fingerprints, digest)
        ? fingerprints[digest]
        : "unknown";
    const result = {
      revision,
      lesson,
      step,
      scope,
      question: c.question,
      sources: c.sources,
      executed: false,
    };
    if (step === "hint") return { ...result, text: c.hint };
    if (step === "proposal") {
      if (lesson !== "source" || scope !== "before")
        return {
          ...result,
          text:
            scope === "after"
              ? "Already matches the repaired example. Test a lockfile edit next."
              : "No matching starter. Compare the selected file with Dockerfile.before before editing.",
        };
      return {
        ...result,
        text: "-COPY . .\n+COPY Gemfile Gemfile.lock ./\n RUN bundle install\n+COPY app.rb ./\n\nReview this change in a disposable copy. Run make docker-cache from the lab root.",
      };
    }
    const text = c.answer + "\n\n" + c.check;
    if (step === "explain") return { ...result, text };
    return {
      ...result,
      text,
      task: "Explain the result using the pinned sources. Ask for a prediction first. Do not change files, deploy or use paid services.",
      replay:
        lesson === "source" || lesson === "lock" ? "make docker-cache" : null,
      cost: "No provider call. Local compute unpriced.",
    };
  }
  return { cases, review, revision };
})();
if (typeof module !== "undefined") module.exports = clinic;
