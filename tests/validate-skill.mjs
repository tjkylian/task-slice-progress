import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const errors = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

function warn(cond, msg) {
  if (!cond) warnings.push(msg);
}

function readUtf8(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

// 1. Required files
const requiredFiles = [
  "SKILL.md",
  "LICENSE",
  "README.md",
  "README.zh-CN.md",
  "CHANGELOG.md",
  "examples/progress.md",
  "references/scheduling-guide.md",
  "references/delegation-and-context.md",
  "tests/test-scenarios.md",
];
for (const file of requiredFiles) {
  check(exists(file), `Missing required file: ${file}`);
}

// 2. SKILL.md frontmatter & rules
const skill = readUtf8("SKILL.md");
const fmMatch = skill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
check(Boolean(fmMatch), "SKILL.md missing valid YAML frontmatter block");

if (fmMatch) {
  const fm = fmMatch[1];
  check(/^name:\s*task-slice-progress\s*$/m.test(fm), "Frontmatter name must be task-slice-progress");
  check(/^description:\s*\S+/m.test(fm), "Frontmatter description must be non-empty");
}

// Required V2.0 mechanisms
const requiredTerms = [
  "Level 0",
  "Level 1",
  "Level 2",
  "Level 3",
  "single-agent",
  "recursive delegation",
  "git diff",
  "node_modules",
  "progress.md",
  "## Goal",
  "## Current State",
  "## Completed",
  "## Decisions",
  "## Validation",
  "## Next",
  "## Blockers",
];
for (const term of requiredTerms) {
  check(skill.includes(term), `SKILL.md missing expected V2.0 content: ${term}`);
}

// Removed V1.0 anti-patterns check (ensure old mandatory rules are gone)
check(!skill.includes("2–6 small, independent slices"), "SKILL.md still contains V1.0 fixed 2-6 slice mandate");
check(!skill.includes("Subagent Isolation (Preferred when supported)"), "SKILL.md still prefers subagent isolation by default");
check(!skill.includes("Pause and remind the user"), "SKILL.md still contains V1.0 mandatory pause reminder");

// 3. Size & heuristic token estimates (NOT exact tokenizer output)
const bytes = Buffer.byteLength(skill, "utf8");
const chars = skill.length;
const words = skill.trim().split(/\s+/).length;
const estTokensByChars = Math.round(chars / 4);
const estTokensByWords = Math.round(words * 1.3);

console.log("SKILL.md metrics (heuristic estimates only):");
console.log(`  Bytes: ${bytes}`);
console.log(`  Chars: ${chars}`);
console.log(`  Words: ${words}`);
console.log(`  Lines: ${skill.split(/\r?\n/).length}`);
console.log(`  Estimated tokens (chars/4): ~${estTokensByChars}`);
console.log(`  Estimated tokens (words*1.3): ~${estTokensByWords}`);

warn(
  estTokensByChars <= 950 && estTokensByWords <= 980,
  `SKILL.md heuristic token estimate may exceed ~900 tokens (chars/4=${estTokensByChars}, words*1.3=${estTokensByWords})`
);

// 4. Relative link check & privacy/secret scan across text files
const textFiles = [
  "SKILL.md",
  "README.md",
  "README.zh-CN.md",
  "CHANGELOG.md",
  "examples/progress.md",
  "references/scheduling-guide.md",
  "references/delegation-and-context.md",
  "tests/test-scenarios.md",
];

const secretPatterns = [
  /ghp_[A-Za-z0-9]{20,}/,
  /gho_[A-Za-z0-9]{20,}/,
  /sk-[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
];
const localPathPatterns = [
  /C:\\Users\\(?!<|<user>)/i,
  /\/Users\/(?!<)/i,
];

for (const file of textFiles) {
  if (!exists(file)) continue;
  const content = readUtf8(file);

  for (const re of secretPatterns) {
    check(!re.test(content), `Potential secret pattern matched in ${file}: ${re}`);
  }
  for (const re of localPathPatterns) {
    check(!re.test(content), `Potential local user path found in ${file}: ${re}`);
  }

  // Check relative markdown links (skip http/https/mailto/#)
  const linkRe = /\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g;
  let match;
  while ((match = linkRe.exec(content)) !== null) {
    const target = match[1].trim();
    if (/^(https?:|mailto:)/i.test(target)) continue;
    const resolved = path.resolve(path.dirname(path.join(ROOT, file)), target);
    check(fs.existsSync(resolved), `Broken relative link in ${file}: ${target}`);
  }
}

// 5. Scenario A-J coverage in tests/test-scenarios.md
const scenarios = readUtf8("tests/test-scenarios.md");
for (const id of ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]) {
  check(scenarios.includes(`| **${id}** |`), `Missing scenario ${id} in tests/test-scenarios.md`);
}

if (warnings.length > 0) {
  console.log("\nWarnings:");
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}

if (errors.length > 0) {
  console.error("\nValidation FAILED:");
  for (const e of errors) console.error(`  [FAIL] ${e}`);
  process.exit(1);
}

console.log("\nValidation PASSED: structure, rules, links, and privacy checks succeeded.");
