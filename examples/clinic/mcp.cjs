"use strict";
const { review, cases } = require("./lesson.js");
const tool = {
  name: "review_lesson",
  description:
    "Read a pinned lesson or propose a change for a recognised fixture digest. No file access or execution.",
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: {
    type: "object",
    additionalProperties: false,
    required: ["lesson", "step"],
    properties: {
      lesson: { type: "string", enum: Object.keys(cases) },
      step: { type: "string", enum: ["hint", "explain", "proposal", "pack"] },
      digest: { type: "string", pattern: "^[a-f0-9]{64}$" },
    },
  },
};
function dispatch(method, params) {
  switch (method) {
    case "initialize":
      return {
        protocolVersion: [
          "2024-11-05",
          "2025-03-26",
          "2025-06-18",
          "2025-11-25",
        ].includes(params.protocolVersion)
          ? params.protocolVersion
          : "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "maestro-clinic", version: "1.0.0" },
      };
    case "ping":
      return {};
    case "tools/list":
      return { tools: [tool] };
    case "tools/call": {
      const a = params.arguments;
      if (
        params.name !== tool.name ||
        !a ||
        Object.keys(a).some(
          (k) => !Object.hasOwn(tool.inputSchema.properties, k),
        ) ||
        typeof a.lesson !== "string" ||
        typeof a.step !== "string" ||
        ("digest" in a &&
          (typeof a.digest !== "string" || !/^[a-f0-9]{64}$/.test(a.digest)))
      )
        throw Error();
      return { content: [{ type: "text", text: JSON.stringify(review(a)) }] };
    }
    default:
      throw Error();
  }
}
require("node:readline")
  .createInterface({ input: process.stdin })
  .on("line", (line) => {
    let id = null;
    try {
      const req = JSON.parse(line);
      if (!Object.hasOwn(req, "id")) return;
      id = req.id;
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          result: dispatch(req.method, req.params || {}),
        }),
      );
    } catch {
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          error: {
            code: -32602,
            message: "Use a listed lesson and action only.",
          },
        }),
      );
    }
  });
