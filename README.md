# Seekr

Seekr searches an indexed collection of web pages and can discover additional pages when local results are insufficient. It combines PostgreSQL full-text search with pgvector similarity search. Turn on **AI answer** to request a summary with numbered links to its sources.

[Project context](PROJECT_CONTEXT.md) · [Architecture decisions](TECHNICAL_DECISIONS.md) · [Progress and verification](PROGRESS.md)

## Run locally

Use Node.js 22.14.0 (see `.node-version`), pnpm 11.9.0 and Docker Compose. Run commands from the repository root. Docker provides PostgreSQL with pgvector and Redis. The API, background worker and web app run separately.

### 1. Configure the environment

```powershell
pnpm install --frozen-lockfile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit the root `.env` before starting services. Keep credentials out of version control.

| Setting | Local configuration |
| --- | --- |
| `DATABASE_URL`, `POSTGRES_*` | Keep the database name, credentials and port consistent. The example uses localhost port 5435. |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | The Compose instance uses localhost port 6379 without a password. A supplied `REDIS_URL` takes precedence. |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Set independent secrets for development. |
| `EMBEDDING_PROVIDER`, `EMBEDDING_MODEL`, `EMBEDDING_DIMENSION` | Use a model configured for the schema's 768-dimensional vectors. Reindex after switching embedding models. |
| `LLM_PROVIDER`, `LLM_MODEL` | Select an available model and provide the corresponding API key. The sample uses `GEMINI_API_KEY`. |
| `PORT`, `API_URL`, `WEB_URL` | API on port 4000 and web app on port 3000 by default. For a different API origin, set `NEXT_PUBLIC_API_URL` in the web process before starting or building Next.js. |

### 2. Start infrastructure and prepare the database

For managed services, skip `pnpm docker:up` and confirm the database target before applying migrations. The following commands assume a new development database with the vector extension available.

```sh
pnpm docker:up
pnpm db:generate
pnpm exec prisma migrate deploy
pnpm --filter @seekr/types build
pnpm --filter @seekr/shared build
```

Optionally run `pnpm db:seed` to populate a development corpus. For real discovery and synthesis, the API needs outbound network access to search providers, source websites and the configured AI services.

### 3. Launch each process in its own terminal

| Command | Purpose |
| --- | --- |
| `pnpm dev:api` | Express API at [localhost:4000](http://localhost:4000/health) |
| `pnpm dev:worker` | BullMQ consumers for crawling and indexing |
| `pnpm dev:web` | Next.js dashboard at [localhost:3000/dashboard](http://localhost:3000/dashboard) |

Check [readiness](http://localhost:4000/ready). Both `database` and `redis` should report `up`. The sidebar's engine indicator checks API liveness. Use readiness to diagnose database connectivity. If a hosted endpoint fails to resolve, check DNS and outbound access from the process running the API. BullMQ recommends a Redis instance with the `noeviction` policy.

## Using the dashboard

The routes `/` and `/dashboard` share the same workspace. Press **Ctrl/Cmd + K** to focus search. Pick **Hybrid** for combined rankings, **Semantic** for related concepts or **Keyword** for lexical matches. Hybrid search uses reciprocal rank fusion.

- Use **New search**, recent searches and saved sources in the collapsible sidebar. Below 960 px, open the menu to access the same navigation.
- Shuffle the example prompts, open search tips, change the theme or pause the lake animation. Motion respects the system's reduced-motion setting.
- Filter the current page by source, switch to compact snippets, bookmark results or copy a search link. A shared link includes the query, so review it before sharing.
- Enable **AI answer** on the first results page. Follow a numbered link to inspect its source or copy the answer with its references. A citation identifies a retrieved source. Check the passage before relying on the claim.

**History and storage.** Bookmarks, recent searches and appearance preferences are browser-local. Clearing History removes the local list. The API separately stores query logs, result clicks and research sessions. Autocomplete can draw on server-side query history and indexed titles. Cache entries and indexed documents have separate lifecycles.

## Architecture

```mermaid
flowchart LR
  Web[Next.js dashboard] -->|Search and research| API[Express API]
  API -->|Full text and vectors| DB[(PostgreSQL + pgvector)]
  API -->|Cache and rate limits| Redis[(Redis)]
  API -->|Insufficient results| Discovery[Web discovery]
  Discovery -->|Extract and index| DB
  API -->|Crawl jobs| Queue[BullMQ on Redis]
  Queue --> Worker[Crawl and index workers]
  Worker --> DB
  API -->|Selected passages| LLM[Research provider]
  LLM -->|Answer with references| API
```

The crawler checks candidate URLs and DNS results, filters HTML responses and deduplicates documents. The research pipeline treats extracted text as untrusted input and limits the context passed to the model. For implementation details see the [crawler](apps/api/src/modules/crawler), [search services](apps/api/src/modules/search/services) and [research module](apps/api/src/modules/research).

## How a search works

1. The API parses the query, checks eligible caches, retrieves local candidates and evaluates relevance. Hybrid mode combines keyword and vector ranks before deduplication and pagination.
2. When discovery is needed, the API compares candidates from available providers. It validates proposed URLs, extracts HTML content, indexes eligible passages and filters the combined results. This query-driven path runs separately from scheduled crawl and index jobs handled by the worker.
3. The web client consumes search progress over server-sent events. With AI enabled, it requests a completed answer from the research endpoint. The API assembles a bounded context and maps citation indices to source passages. Insufficient context produces an explicit message.
4. The UI displays results and records clicks asynchronously. Analytics summarize query volume, latency and click-through rates.

## API quick reference

Paths below are relative to the API origin. See [the router](apps/api/src/routes/index.ts) for other route groups, including authentication, sources, crawl jobs and cache management.

| Method and path | Purpose |
| --- | --- |
| `GET /health`, `GET /ready`, `GET /metrics` | Liveness, dependency checks and Prometheus metrics |
| `GET /api/v1/search` | Query with `q`, `mode`, `page` and `limit` |
| `GET /api/v1/search/stream` | Progressive search events and final response |
| `GET /api/v1/search/suggestions`, `GET /api/v1/search/analytics` | Autocomplete and aggregate metrics |
| `POST /api/v1/search/feedback` | Record a click with `searchQueryId`, `chunkId` and `action: "click"` |
| `POST /api/v1/research`, `POST /api/v1/research/stream` | Completed or streamed synthesis |
| `GET /api/v1/research/:id`, `GET /api/v1/research/:id/sources` | Stored session and source details |

### End-to-end check

```powershell
$api = 'http://localhost:4000/api/v1'
$query = 'Who is the Prime Minister of the UK?'
$encoded = [uri]::EscapeDataString($query)
$search = Invoke-RestMethod "$api/search?q=$encoded&mode=HYBRID"
$search.data.results | Select-Object rank, title, url
$body = @{ query = $query; mode = 'HYBRID'; maxSources = 5 } | ConvertTo-Json
$research = Invoke-RestMethod "$api/research" -Method Post -ContentType 'application/json' -Body $body
$research.data.answer
$research.data.citations | Select-Object citationIndex, url, excerpt
```

Compare the answer with the [GOV.UK office page](https://www.gov.uk/government/ministers/prime-minister). Check the current holder and appointment date in the retrieved passage. The office page is a discovery seed. Its contents supply the name. A warm index can satisfy the request without another crawl.

## Build and test

```sh
pnpm build
pnpm --filter @seekr/web exec tsc --noEmit --incremental false
pnpm exec vitest run --no-file-parallelism
pnpm evaluation:run
```

**Use dedicated test PostgreSQL and Redis instances.** Cache and rate-limit suites clear shared key patterns, and integration tests write database records. Verify connection targets first. Some retrieval tests depend on indexed content, including distributed computing and Turing completeness. Evaluation metrics depend on the corpus and provider settings. See [PROGRESS.md](PROGRESS.md) for the scope of the last recorded checks.
