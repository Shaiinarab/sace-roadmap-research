import { readFileSync } from "node:fs";

const errors = [];
const assert = (condition, message) => {
  if (!condition) errors.push(message);
};
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

function getConfig(html, file) {
  const match = html.match(/window\\.SACE_DIAG\\s*=\\s*(\\{[\\s\\S]*?\\});/);
  if (!match) {
    errors.push(file + ": window.SACE_DIAG configuration not found");
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch {
    errors.push(file + ": diagnostic configuration is not valid JSON");
    return null;
  }
}

const indexHtml = read("../index.html");
const stagesHtml = read("../stages.html");
const engine = read("../assets/sace-diag.js");
const pkg = JSON.parse(read("../package.json"));
const indexConfig = getConfig(indexHtml, "index.html");
const stagesConfig = getConfig(stagesHtml, "stages.html");

assert(Boolean(indexConfig), "index.html diagnostic configuration is required");
assert(Boolean(stagesConfig), "stages.html diagnostic configuration is required");

if (indexConfig && stagesConfig) {
  assert(JSON.stringify(indexConfig) === JSON.stringify(stagesConfig),
    "index.html and stages.html must use the same diagnostic configuration");
}

const config = indexConfig;
if (config) {
  assert(typeof config.title === "string" && config.title.trim(), "diagnostic title is required");
  assert(typeof config.intro === "string" && config.intro.trim(), "diagnostic introduction is required");
  assert(Array.isArray(config.stages) && config.stages.length === 8, "expected eight diagnostic stages");

  const stageCodes = (config.stages || []).map(stage => stage.num);
  assert(new Set(stageCodes).size === stageCodes.length, "stage codes must be unique");

  for (const [stageIndex, stage] of (config.stages || []).entries()) {
    const prefix = "stage " + (stageIndex + 1);
    assert(typeof stage.num === "string" && stage.num.trim(), prefix + ": stage code is required");
    assert(typeof stage.title === "string" && stage.title.trim(), prefix + ": title is required");
    assert(Array.isArray(stage.qs) && stage.qs.length === 2, prefix + ": expected exactly two questions");

    for (const [questionIndex, question] of (stage.qs || []).entries()) {
      const qPrefix = prefix + ", question " + (questionIndex + 1);
      assert(typeof question.q === "string" && question.q.trim(), qPrefix + ": prompt is required");
      assert(Array.isArray(question.opts) && question.opts.length >= 2, qPrefix + ": at least two options are required");
      assert(new Set(question.opts).size === question.opts.length, qPrefix + ": options must be unique");
      assert(Number.isInteger(question.a) && question.a >= 0 && question.a < (question.opts || []).length,
        qPrefix + ": answer key is outside the options range");
      assert(typeof question.concept === "string" && question.concept.trim(), qPrefix + ": concept is required");
    }
  }

  assert(Array.isArray(config.nextLinks) && config.nextLinks.length > 0, "diagnostic nextLinks are required");
  for (const link of config.nextLinks || []) {
    assert(typeof link.t === "string" && link.t.trim(), "next link title is required");
    assert(typeof link.d === "string" && link.d.trim(), "next link description is required");
    try {
      const url = new URL(link.href);
      assert(url.protocol === "https:", "next link must use HTTPS: " + link.href);
    } catch {
      errors.push("invalid next link URL: " + link.href);
    }
  }
}

assert(!pkg.dependencies?.["htmx.org"] && !pkg.devDependencies?.["htmx.org"],
  "static research pages should not carry the unused htmx dependency");
assert(!indexHtml.includes("assets/htmx.min.js") && !stagesHtml.includes("assets/htmx.min.js"),
  "static pages must not load the unused htmx runtime");
assert(indexHtml.includes('aria-live="polite"') && stagesHtml.includes('aria-live="polite"'),
  "diagnostic roots must announce changes to assistive technology");
assert(engine.includes("safeHref") && engine.includes('rel="noopener noreferrer"'),
  "diagnostic engine must validate links and protect new browsing contexts");
assert(!engine.includes("مسلط") && !engine.includes("مرحله صفر"),
  "diagnostic result must not claim mastery or recommend a nonexistent stage zero");

if (errors.length) {
  console.error("Diagnostic validation failed with " + errors.length + " issue(s):");
  for (const error of errors) console.error("- " + error);
  process.exitCode = 1;
} else {
  const total = config.stages.reduce((count, stage) => count + stage.qs.length, 0);
  console.log("Diagnostic structure is valid: " + config.stages.length + " stages, " + total + " questions.");
  console.log("The self-check remains a starting-point suggestion, not a standardized assessment.");
}
