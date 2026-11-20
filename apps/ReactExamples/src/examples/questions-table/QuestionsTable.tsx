import { useEffect, useState } from "react";
import "./QuestionsTable.css";

// A PAGE WITH A SEARCH BOX, FILTERS, A TABLE AND PAGINATION. The data is the PrepHub interview questions (needs the API: yarn api:dev).
//
// The design in one picture:
//
//   QuestionsPage     the ONE place that owns the state (search, filters, page) and loads the data
//   ├── SearchBox     just an input: it shows a value and reports what the user typed
//   ├── Filters       two dropdowns: category and difficulty
//   ├── QuestionsTable   only shows the rows it is given
//   └── Pagination    Previous / Next, it only reports which page the user wants
//
// The small components know nothing about fetching. They get props and call a function. That makes them easy to read, test and reuse.
//
// The API:  GET /api/v1/delivery/questions?search=&category=&difficulty=&page=&limit=   (forwarded to http://localhost:5001 by the dev server)
const API = "/api/v1/delivery";
const PAGE_SIZE = 10;

interface Question {
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  categorySlug: string;
  sectionSlug: string;
  tags: { name: string }[];
}
interface Category {
  name: string;
  slug: string;
}
// Everything the user chose. When this changes, the list is loaded again.
interface Query {
  search: string;
  category: string;
  difficulty: string;
  page: number;
}

// The search text changes on every key. This gives back the text only after the typing has paused, so we do not call the API for every letter.
function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id); // a new key cancels the old timer
  }, [value, ms]);
  return debounced;
}

// ---------------------------------------------------------------------------------------------
// The small components: props in, callbacks out. No state, no fetching.
// ---------------------------------------------------------------------------------------------
function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <input type="search" placeholder="Search the title..." value={value} onChange={(event) => onChange(event.target.value)} />;
}

function Filters({ query, categories, onChange }: { query: Query; categories: Category[]; onChange: (patch: Partial<Query>) => void }) {
  return (
    <>
      <select value={query.category} onChange={(event) => onChange({ category: event.target.value })}>
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
          </option>
        ))}
      </select>
      <select value={query.difficulty} onChange={(event) => onChange({ difficulty: event.target.value })}>
        <option value="">Any difficulty</option>
        <option value="EASY">Easy</option>
        <option value="MEDIUM">Medium</option>
        <option value="HARD">Hard</option>
      </select>
    </>
  );
}

function QuestionsTable({ questions }: { questions: Question[] }) {
  return (
    <table className="qt-table">
      <thead>
        <tr>
          <th>Question</th>
          <th>Category</th>
          <th>Difficulty</th>
          <th>Tags</th>
        </tr>
      </thead>
      <tbody>
        {questions.map((question) => (
          // The key must be unique and stable: not the position in the list, because the list changes when you filter.
          <tr key={`${question.categorySlug}/${question.sectionSlug}/${question.slug}`}>
            <td>{question.title}</td>
            <td>{question.categorySlug}</td>
            <td>{question.difficulty ?? "-"}</td>
            <td>{question.tags.map((tag) => tag.name).join(", ")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Pagination({ page, totalPages, total, onPageChange }: { page: number; totalPages: number; total: number; onPageChange: (page: number) => void }) {
  return (
    <div className="qt-pagination">
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages} ({total} questions)
      </span>
      <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The page: it owns the state and loads the data.
// ---------------------------------------------------------------------------------------------
export function QuestionsTablePage() {
  const [query, setQuery] = useState<Query>({ search: "", category: "", difficulty: "", page: 1 });
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Change some of the choices. The page goes back to 1, unless the change IS the page (a filter that leaves you on page 5 may show nothing).
  const update = (patch: Partial<Query>) => setQuery({ ...query, page: 1, ...patch });

  const search = useDebounced(query.search, 400); // only the search text is delayed; the filters and the page react at once

  // The categories for the dropdown: loaded once.
  useEffect(() => {
    fetch(`${API}/categories`)
      .then((response) => response.json())
      .then((body) => setCategories(body.data.categories))
      .catch(() => setError("Could not load the categories. Is the API running? yarn api:dev"));
  }, []);

  // The list: loaded whenever the search, a filter or the page changes.
  useEffect(() => {
    let ignore = false; // set to true by the cleanup when a newer request starts, so an old slow answer is thrown away
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ page: String(query.page), limit: String(PAGE_SIZE) });
    if (search) params.set("search", search);
    if (query.category) params.set("category", query.category);
    if (query.difficulty) params.set("difficulty", query.difficulty);

    fetch(`${API}/questions?${params}`)
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}`);
        return response.json();
      })
      .then((body) => {
        if (ignore) return;
        setQuestions(body.data.entries);
        setTotal(body.meta.total);
        setTotalPages(Math.max(1, body.meta.totalPages)); // the API says 0 pages when nothing matches; show "1 of 1"
        setLoading(false);
      })
      .catch((cause: Error) => {
        if (ignore) return;
        setError(`Could not load the questions (${cause.message}). Is the API running? yarn api:dev`);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [search, query.category, query.difficulty, query.page]);

  return (
    <div>
      <div className="qt-toolbar">
        <SearchBox value={query.search} onChange={(value) => update({ search: value })} />
        <Filters query={query} categories={categories} onChange={update} />
      </div>

      {error && <p className="qt-error">{error}</p>}

      {/* While the next page loads, the old rows stay (dimmed) instead of the table jumping to empty. */}
      <div className={loading ? "qt-loading" : undefined}>
        <QuestionsTable questions={questions} />
      </div>
      {!loading && !error && questions.length === 0 && <p>No questions match.</p>}

      <Pagination page={query.page} totalPages={totalPages} total={total} onPageChange={(page) => update({ page })} />
    </div>
  );
}
