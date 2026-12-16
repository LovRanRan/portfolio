# David Zhou · Data Analyst

[Analytics home](https://haichuanzhou.com/) · [AI Engineering](https://haichuanzhou.com/engineering/) · [Résumé](https://haichuanzhou.com/David_Zhou_Data_Analyst.pdf)

## Interactive projects

The analytics homepage runs in the browser using HTML, CSS, ES modules and aggregate data.
The charts, tables and CSV exports read from the same project summaries. No API key, database
connection or hosted workbook is needed to explore them.

- [Credit risk](https://haichuanzhou.com/#credit-risk) compares six payment windows and four
  credit limit bands. [PostgreSQL and Tableau project](https://github.com/LovRanRan/credit-card-risk-analytics).
- [Customer segmentation](https://haichuanzhou.com/#customer-segmentation) compares sales
  and purchasing behavior. Customer counts and sales were reconstructed from the rounded
  cluster means in the [retail notebook](https://github.com/LovRanRan/behavioral-customer-intelligence/blob/main/notebooks/01_data_cleaning.ipynb).
- [AI performance](https://haichuanzhou.com/#ai-performance) compares matched coding tasks
  and uses completed responses for timing and quality. [Benchmark results](https://github.com/LovRanRan/agent-eval-harness/tree/main/report/full_v1).

Source references and aggregate inputs live in `assets/da/data/projects.mjs`.
The credit and retail studies use aggregate derivatives of UCI datasets
[Default of Credit Card Clients](https://doi.org/10.24432/C55S3H) by I. Yeh and
[Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail) by D. Chen
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Inter and Manrope font
licenses are included alongside the self-hosted fonts.

## AI Engineering

- `engineering/index.html` contains the original agent projects, writing and chat interface.
- `functions/api/chat.js` — Cloudflare Pages Function. Streams responses from the Claude
  API (`claude-haiku-4-5`). Hybrid RAG: a condensed knowledge base lives in a cached
  system prompt, and each question additionally retrieves top-5 excerpts from the
  projects' real design docs via Workers AI (`bge-m3` embeddings) + Vectorize
  (`portfolio-docs` index, 1024-dim cosine). Answers cite their source files.
  Retrieval fails open — chat works even if the index is unavailable.
- `functions/api/knowledge.js` — condensed knowledge base about the featured projects.
- `functions/api/ingest.js` — secret-gated (Bearer `INGEST_TOKEN`) endpoint that embeds
  and upserts document chunks into Vectorize.
- `scripts/ingest.mjs` — reads markdown docs from the sibling project repos
  (`../wayfinder`, `../agent-eval-harness`, `../project5`), chunks by heading
  (≤3,500 chars), and POSTs them to `/api/ingest`. Re-run after docs change:

  ```bash
  INGEST_TOKEN=$(cat .ingest-token) node scripts/ingest.mjs
  ```

The API key lives only in Cloudflare (or `.dev.vars` locally) — it is never exposed to
the browser. If the key isn't configured, the endpoint returns 503 and the widget shows a
graceful fallback message.

## Development

```sh
npm ci
npm test
npm run build
npm run dev
```

Visit http://localhost:8788. Run the build again after editing sources. For purely static
preview, run `python3 -m http.server 8788 --bind 127.0.0.1 --directory public` after building.
Only the chat function needs `ANTHROPIC_API_KEY` in a local `.dev.vars` file.

## Cloudflare Pages

Use the existing `portfolio` project. Run `npm run deploy` from the appropriate branch
with Wrangler authenticated. The production branch is `main`. The build script recreates
`public/` with selected browser files and résumé redirects. Deploy only this output folder.
Wrangler bundles `functions/` separately. Local credentials, tests and scripts stay outside
the static bundle. The Workers AI, Vectorize and rate-limit KV bindings live in
`wrangler.toml`. The deployed project uses encrypted variables for API credentials.

The chat function limits each reply to 2,048 tokens and each conversation to 40 messages.
A KV counter limits each IP to 10 requests per minute when available.
