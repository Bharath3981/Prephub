# LinkedIn interview reports: real questions from real interviews

A running log of interview experiences people post (mostly on LinkedIn). Each report is broken into topics, mapped to
PrepHub, and reviewed later one by one. Add new reports at the **bottom** with the next number.

## How to use this file

1. Paste the post under a new `## Report N` heading (company, role, date seen).
2. Split it into **questions**, and for each one write where it lives in PrepHub (slug) or mark it **gap**.
3. Add what is missing to PrepHub (interview question in the house format, code run before publishing).
4. Set the **review status** and tick the study checkbox when you can answer it out loud.

Review status values: `new` (just logged), `mapped` (checked against PrepHub), `added` (gaps filled), `reviewed` (you answered it).

## Pattern across reports (update as more arrive)

- Interviews are **practical**: live coding with a hook and an API, then "explain why".
- The same core keeps returning: hooks and custom hooks, re-renders, state management choices, testing, closures, API
  error handling, React 18/19, Node.js depth, and AI-assisted work.

---

## Report 1: Synechron, Frontend / React.js role

- **Source:** LinkedIn post, pasted 2026-10-12 (author's own interview experience).
- **Style:** more practical than theoretical.
- **Status:** `added`

| # | Question as asked | Where in PrepHub | Status |
|---|---|---|---|
| 1 | What React features have you used in real projects? | `react-hooks-used-in-real-projects-and-when` (new), `react-18-19-new-features` | added |
| 2 | Which hooks do you use and when? | `react-hooks-used-in-real-projects-and-when` (new) | added |
| 3 | Have you created custom hooks? Explain one. | `custom-hooks` (useDebounce), `react-machine-coding-usefetch-custom-hook` (new) | covered + added |
| 4 | Which React version are you using? Major changes in newer versions? | `react-18-19-new-features` | covered |
| 5 | How do you identify and fix unnecessary re-renders? | `react-find-and-fix-unnecessary-re-renders` (new, counts measured), `react-performance-optimisation` | added |
| 6 | Redux vs Context API: when each? | `context-vs-redux-zustand-react-query` | covered |
| 7 | **Live coding:** fetch from an API, custom data-fetching hook, handle errors, show all titles, then return only the first item | `react-machine-coding-usefetch-custom-hook` (new; 5 tests run) | added |
| 8 | Experience with Jest and React Testing Library? Types of test cases? How do you test components? | `react-testing-jest-rtl-types-of-tests` (new; code run), lesson `testing-react-components` | added |
| 9 | Rate yourself in JavaScript out of 5 | `rate-yourself-and-describe-your-experience-javascript-react-node` (new) | added |
| 10 | Explain JavaScript closures with an example | `what-is-a-closure` (JavaScript interview section) | covered |
| 11 | Practical JavaScript concepts used in your projects | `rate-yourself-...` (talking points), JavaScript senior questions | covered |
| 12 | Experience with Node.js? To what extent? | `rate-yourself-and-describe-your-experience-javascript-react-node` (new), Node.js interview section | added |
| 13 | Have you used GitHub Copilot or other AI tools? | `using-github-copilot-and-ai-coding-tools-in-real-work` (new) | added |

**Author's takeaway:** be able to apply concepts in real scenarios and explain the "why" behind decisions.

**Checklist the author recommends** (tick when you can answer without notes):

- [ ] React hooks and custom hooks
- [ ] API integration and error handling
- [ ] Performance and re-render optimisation
- [ ] Redux / Context API
- [ ] JavaScript fundamentals
- [ ] Jest and React Testing Library
- [ ] React 18 / 19 concepts
- [ ] Next.js and frontend architecture
- [ ] Practical coding problems (hook, debounce, infinite scroll)
- [ ] AI-assisted development

**Practice drill (30 minutes):** write `useFetch` from memory with an empty editor (state, `res.ok`, abort cleanup,
`select`), then write the three tests (loading and data, 500 error, abort on url change) in React Testing Library.
