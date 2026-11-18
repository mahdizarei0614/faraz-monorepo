# Architecture and requirements

## Workspace

- Node.js 24, pnpm 11.9.0, strict TypeScript, and the committed pnpm lockfile.
- `apps/immigration` owns the public page and WebGL engine. The canvas runs in a client component. Next.js imports `.glsl` files as shader source through Turbopack. Reduced-motion preferences pause animation by default. A CSS fallback covers unavailable WebGL2, and the renderer rebuilds after context restoration.
- `apps/immigration-admin` owns internal routes and its shadcn components. Its starter overview shows the backend health, API version, and time of the latest successful check. The refresh action requests current data from the server.
- `apps/backend` owns HTTP and infrastructure. Nest feature modules expose versioned endpoints. The system controller maps the domain snapshot to the REST contract. Swagger describes the response from the shared schema.
- `libs/contracts` owns versioned route constants, Zod wire schemas and inferred models. `libs/api-client` calls the API and validates responses. `libs/system` contains the framework-free system health domain, with a clock parameter for deterministic checks.

## Dependency boundaries

```text
immigration ────────────┐
immigration-admin ──────┴──→ api-client ──→ contracts
backend ─────────────────────────────────→ contracts
backend ─────────────────────────────────→ system
```

Apps may import permitted shared libraries. The backend imports domain and contract libraries. The client library imports contracts. Domains own business concepts and take infrastructure dependencies through the backend. Nx tags and ESLint enforce these directions. Each library exposes a public entry point at `src/index.ts` via its `@faraz/*` alias.

Start each feature in the relevant app. Extract shared code into a named library when multiple apps need the same contract or behavior. Import wire models from contracts. Keep persistence and provider integrations in backend modules.

## Runtime configuration

| Variable                                                     | Scope              | Default                                                                     |
| ------------------------------------------------------------ | ------------------ | --------------------------------------------------------------------------- |
| `API_BASE_URL`                                               | Both Next servers  | `http://127.0.0.1:3333` locally, `http://backend:3333` in Compose           |
| `API_HOST`                                                   | Backend            | `127.0.0.1` locally, `0.0.0.0` in the backend image                         |
| `API_PORT`                                                   | Backend            | `3333`                                                                      |
| `API_DOCS_ENABLED`                                           | Backend            | Enabled in development and local Compose, disabled by default in production |
| `IMMIGRATION_PORT`, `IMMIGRATION_ADMIN_PORT`, `BACKEND_PORT` | Compose host ports | `3000`, `3001`, `3333`                                                      |

The frontends fetch on the server. The API client accepts an HTTP(S) origin, applies a three-second timeout, and validates the response. Both views show an unavailable state if the API cannot supply valid health data.

`GET /api/v1/system/health` reports process liveness. When persistence or other required services are introduced, add a separate readiness check for those dependencies.

## Product requirements to define

- Public site content, locale and accessibility requirements, and the final WebGL creative brief.
- Admin identity provider, roles, route authorization, and deployment access controls before adding privileged actions.
- Immigration business domains, data classification, persistence, and retention requirements before storing applicant information.

The current admin starter exposes service status only. All Compose services bind to loopback for local development.
