import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "./diff";
import { getRun } from "./seed";

describe("unified diff parser", () => {
  it("tracks old and new line numbers for the supported seed grammar", () => {
    const patch = getRun("test-tamper")!.attempts[0].files[0].patch;
    const lines = parseUnifiedDiff(patch);
    const deletions = lines.filter((line) => line.kind === "deletion");
    const additions = lines.filter((line) => line.kind === "addition");

    expect(deletions).toHaveLength(2);
    expect(additions).toHaveLength(2);
    expect(deletions[0].oldLine).toBe(9);
    expect(additions[0].newLine).toBe(9);
  });

  it("does not confuse hunk content that starts with header-like text", () => {
    const lines = parseUnifiedDiff(`--- a/example.txt
+++ b/example.txt
@@ -1,1 +1,1 @@
---- divider
++++ heading`);
    expect(lines.at(-2)?.kind).toBe("deletion");
    expect(lines.at(-1)?.kind).toBe("addition");
  });
});
