import { mkdirSync, writeFileSync } from "node:fs";
import labels from "@fixture/label" with { type: "json" };

const title = "Release";
const verdict = process.env.VERDICT;
if (!Object.hasOwn(labels, verdict) || verdict === "runtime") throw Error("Unknown verdict");
mkdirSync("dist", {recursive: true});
writeFileSync("dist/index.html", `<h1>${title}</h1><strong>${labels[verdict]}</strong>`);
