import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Create only missing milestones. Preserve existing dates, descriptions, and state.
// GitHub CLI handles authentication; no tokens are read or written by this script.
const configuration = JSON.parse(
  readFileSync(new URL("../.github/milestones.json", import.meta.url), "utf8"),
);

function api(args, input) {
  return JSON.parse(
    execFileSync("gh", ["api", ...args], {
      encoding: "utf8",
      input,
      stdio: ["pipe", "pipe", "inherit"],
    }),
  );
}

try {
  const { repository, milestones } = configuration;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
    throw new Error("Expected repository in owner/name format.");
  }
  if (!Array.isArray(milestones) || milestones.some((m) => !m.title || !m.description)) {
    throw new Error("Each milestone needs a title and description.");
  }
  if (new Set(milestones.map((m) => m.title)).size !== milestones.length) {
    throw new Error("Milestone titles must be unique.");
  }

  const pages = api([
    `repos/${repository}/milestones?state=all&per_page=100`,
    "--paginate",
    "--slurp",
  ]);
  const existing = new Map(pages.flat().map((m) => [m.title, m]));

  for (const milestone of milestones) {
    if (existing.has(milestone.title)) {
      console.log(`Exists: ${milestone.title} — ${existing.get(milestone.title).html_url}`);
      continue;
    }
    const created = api(
      [`repos/${repository}/milestones`, "--method", "POST", "--input", "-"],
      JSON.stringify({ title: milestone.title, description: milestone.description }),
    );
    existing.set(created.title, created);
    console.log(`Created: ${created.title} — ${created.html_url}`);
  }
} catch (error) {
  console.error(`Milestone setup failed: ${error.message}`);
  console.error("Install GitHub CLI, run gh auth login, and verify repository write access. Rerunning is safe.");
  process.exitCode = 1;
}
