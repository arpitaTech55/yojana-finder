# Yojana Finder

Scheme details are buried in long pages and PDFs. Type your situation in Hindi or English and see which schemes may fit, which are ruled out and why, with a source link for each.

**Stack:** React, Tailwind CSS, Vite.

**Run:** `npm install`, then `npm run dev`. **Build:** `npm run build` (outputs to `docs/`). **Test:** `npm test`

## How it works
1. Regex picks up age, income, category and student status.
2. A small Hindi word map adds English search terms.
3. BM25 ranks the schemes, then eligibility rules filter them.

## Results (25 test questions)
| Version | Recall@3 | Exact match |
|---|---|---|
| Keyword only | 54% | 0/25 |
| Hindi mapping + eligibility rules | 89% | 17/25 |

I wrote both the rules and the questions, so treat these numbers as optimistic.

## Features
Demo sign-in and saved schemes (stored in the browser only, not real authentication), light/dark switch, live eligibility form, filters, document checklists.

## Limits and next steps
- Only 26 schemes, and only the main criteria. State rules differ.
- No embeddings, reranker or LLM yet.
- Next: FastAPI, Postgres with pgvector, React, Docker, and ingestion of official PDFs.
