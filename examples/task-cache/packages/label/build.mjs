import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("dist", {recursive: true});
writeFileSync("dist/label.json", JSON.stringify({
  ready: "Verified",
  held: "Hold",
  runtime: process.version
}));
