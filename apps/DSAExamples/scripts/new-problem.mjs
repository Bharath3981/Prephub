// Creates a new problem folder from _template:  yarn new <category> <difficulty> <slug> "Title" [--tests]
//   yarn new arrays easy two-sum "Two Sum"           ->  arrays/easy/two-sum/index.html and main.js
//   yarn new arrays easy two-sum "Two Sum" --tests   ->  also tests/arrays/easy/two-sum.js (the test cases, kept outside main.js)

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { CATEGORIES, DIFFICULTIES } from "../shared/categories.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const withTests = args.includes("--tests");
const [category, difficulty, slug, ...titleParts] = args.filter((arg) => arg !== "--tests");
const title = titleParts.join(" ").trim();

const usage = () => {
  console.error('Usage: yarn new <category> <difficulty> <slug> "Title" [--tests]');
  console.error(`  category:   ${CATEGORIES.map((c) => c.id).join(", ")}`);
  console.error(`  difficulty: ${DIFFICULTIES.map((d) => d.id).join(", ")}`);
  console.error('  slug:       lowercase words joined with "-", for example two-sum');
  console.error("  --tests     also create the test cases file in tests/");
  process.exit(1);
};

if (!category || !difficulty || !slug || !title) usage();
if (!CATEGORIES.some((c) => c.id === category)) {
  console.error(`Unknown category "${category}".`);
  usage();
}
if (!DIFFICULTIES.some((d) => d.id === difficulty)) {
  console.error(`Unknown difficulty "${difficulty}".`);
  usage();
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error(`The slug "${slug}" must be lowercase letters and digits joined with "-".`);
  usage();
}

const folder = path.join(root, category, difficulty, slug);
const testsFile = path.join(root, "tests", category, difficulty, `${slug}.js`);
if (existsSync(folder)) {
  console.error(`${path.relative(root, folder)} already exists.`);
  process.exit(1);
}
if (withTests && existsSync(testsFile)) {
  console.error(`${path.relative(root, testsFile)} already exists.`);
  process.exit(1);
}

const escapeHtml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Copies a template file, filling in the title. */
async function copyTemplate(name, target, isHtml = false) {
  const text = await readFile(path.join(root, "_template", name), "utf8");
  await mkdir(path.dirname(target), { recursive: true });
  const functionName = slug.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase()); // two-sum -> twoSum: the method that does the work
  await writeFile(target, text.replaceAll("__TITLE__", isHtml ? escapeHtml(title) : title).replaceAll("__FUNCTION__", functionName));
}

await copyTemplate("index.html", path.join(folder, "index.html"), true);
await copyTemplate("main.js", path.join(folder, "main.js"));
if (withTests) await copyTemplate("tests.js", testsFile);

const relFolder = path.join(category, difficulty, slug);
console.log(`Created ${relFolder}/ (index.html, main.js)`);
if (withTests) console.log(`Created ${path.relative(root, testsFile)}`);
console.log(`Write the description in ${path.join(relFolder, "index.html")} and your code in ${path.join(relFolder, "main.js")}.`);
console.log(`Open http://localhost:5190/${category}/${difficulty}/${slug}/ . RUN_TESTS in main.js decides: true shows the tests on the page, false runs your own examples (F12 for the console).`);
if (!withTests) console.log(`To add test cases later, create tests/${category}/${difficulty}/${slug}.js (copy _template/tests.js).`);
