// The home page: finds every problem folder, then lists them by category and difficulty.
// A problem is any <category>/<difficulty>/<slug>/index.html. Its category and difficulty come from the path, its name from
// the <h1> and its description from the <p class="lead"> of that page, so each problem is described in one place only.

import { CATEGORIES, DIFFICULTIES } from "./categories.js";
import { el } from "./util.js";

const pages = import.meta.glob(["/*/*/*/index.html", "!/node_modules/**"], { query: "?raw", import: "default", eager: true });

const parser = new DOMParser();
const problems = Object.entries(pages)
  .map(([path, html]) => {
    const [category, difficulty, slug] = path.split("/").filter(Boolean);
    const doc = parser.parseFromString(html, "text/html");
    return {
      category,
      difficulty,
      slug,
      title: doc.querySelector("h1")?.textContent.trim() || slug,
      summary: doc.querySelector("p.lead")?.textContent.trim() ?? "",
      href: `/${category}/${difficulty}/${slug}/`,
    };
  })
  .filter((p) => CATEGORIES.some((c) => c.id === p.category) && DIFFICULTIES.some((d) => d.id === p.difficulty));

const state = { category: "all", difficulty: "all", query: "" };

const countBy = (predicate) => problems.filter(predicate).length;
const matches = (p) =>
  (state.category === "all" || p.category === state.category) &&
  (state.difficulty === "all" || p.difficulty === state.difficulty) &&
  (!state.query || `${p.title} ${p.summary}`.toLowerCase().includes(state.query.toLowerCase()));

function chip(label, value, key, count) {
  return el(
    "button",
    {
      type: "button",
      class: `chip${count === 0 ? " empty" : ""}`,
      "aria-pressed": String(state[key] === value),
      onClick: () => {
        state[key] = value;
        render();
      },
    },
    label,
    el("small", { text: String(count) }),
  );
}

function renderFilters() {
  document.getElementById("categories").replaceChildren(
    chip("All", "all", "category", problems.length),
    ...CATEGORIES.map((c) => chip(c.name, c.id, "category", countBy((p) => p.category === c.id))),
  );
  document.getElementById("difficulties").replaceChildren(
    chip("Any difficulty", "all", "difficulty", problems.length),
    ...DIFFICULTIES.map((d) => chip(d.name, d.id, "difficulty", countBy((p) => p.difficulty === d.id))),
  );
}

function renderList() {
  const shown = problems.filter(matches);
  document.getElementById("count").textContent = `${shown.length} ${shown.length === 1 ? "problem" : "problems"}`;
  const list = document.getElementById("list");
  if (shown.length === 0) {
    list.replaceChildren(
      el("div", { class: "card empty-state" }, problems.length === 0 ? 'No problems yet. Add one with: yarn new <category> <difficulty> <slug> "Title"' : "No problem matches these filters."),
    );
    return;
  }
  const sections = CATEGORIES.filter((c) => shown.some((p) => p.category === c.id)).map((category) =>
    el(
      "section",
      { class: "group" },
      el("h2", {}, category.name, el("span", { class: "blurb", text: category.blurb })),
      ...DIFFICULTIES.filter((d) => shown.some((p) => p.category === category.id && p.difficulty === d.id)).map((difficulty) =>
        el(
          "div",
          {},
          el("div", { class: "level" }, el("span", { class: `badge ${difficulty.id}`, text: difficulty.name })),
          el(
            "ul",
            { class: "problems" },
            ...shown
              .filter((p) => p.category === category.id && p.difficulty === difficulty.id)
              .sort((a, b) => a.title.localeCompare(b.title))
              .map((p) => el("li", {}, el("a", { class: "problem-link", href: p.href }, el("strong", { text: p.title }), el("span", { text: p.summary })))),
          ),
        ),
      ),
    ),
  );
  list.replaceChildren(...sections);
}

function render() {
  renderFilters();
  renderList();
}

document.getElementById("search").addEventListener("input", (event) => {
  state.query = event.target.value.trim();
  renderList();
});

render();
