import type { ParsedDiffLine } from "./domain";

const hunkPattern = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;

export function parseUnifiedDiff(patch: string): ParsedDiffLine[] {
  let oldLine = 0;
  let newLine = 0;
  let insideHunk = false;

  return patch.split("\n").map((content, index) => {
    const match = content.match(hunkPattern);
    if (match) {
      insideHunk = true;
      oldLine = Number.parseInt(match[1], 10);
      newLine = Number.parseInt(match[2], 10);
      return { id: `line-${index}`, kind: "hunk", oldLine: null, newLine: null, content };
    }
    if (!insideHunk && (content.startsWith("+++") || content.startsWith("---") || content.startsWith("diff "))) {
      return { id: `line-${index}`, kind: "meta", oldLine: null, newLine: null, content };
    }
    if (content.startsWith("+")) {
      const line = { id: `line-${index}`, kind: "addition" as const, oldLine: null, newLine, content };
      newLine += 1;
      return line;
    }
    if (content.startsWith("-")) {
      const line = { id: `line-${index}`, kind: "deletion" as const, oldLine, newLine: null, content };
      oldLine += 1;
      return line;
    }
    const line = { id: `line-${index}`, kind: "context" as const, oldLine, newLine, content };
    if (!content.startsWith("\\")) {
      oldLine += 1;
      newLine += 1;
    }
    return line;
  });
}

export function diffTotals(files: Array<{ additions: number; deletions: number }>) {
  return files.reduce(
    (total, file) => ({
      additions: total.additions + file.additions,
      deletions: total.deletions + file.deletions,
    }),
    { additions: 0, deletions: 0 },
  );
}
