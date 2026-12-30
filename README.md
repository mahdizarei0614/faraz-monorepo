# Faraz Monorepo

Nx workspace for Faraz Immigration. The public website renders an interactive GLSL scene. The admin dashboard reads live backend health through a typed server-side client.

| Nx project          | Stack                                         | Local URL                                  |
| ------------------- | --------------------------------------------- | ------------------------------------------ |
| `immigration`       | Next.js App Router, WebGL2, GLSL              | [Website](http://127.0.0.1:3000)           |
| `immigration-admin` | Next.js App Router, shadcn/ui, Tailwind CSS 4 | [Admin](http://127.0.0.1:3001)             |
| `backend`           | NestJS, Express, OpenAPI                      | [API docs](http://127.0.0.1:3333/api/docs) |

## Run with Docker

Install Node.js 24, pnpm 11.9.0, and Docker with the Compose plugin. The first build downloads the base image and dependencies.

```sh
pnpm docker:up
```

This builds and starts all three services and waits for their health checks. Compose publishes the ports on loopback. Copy the root `.env.example` to `.env` to change host ports. The containers use the backend's Compose service name and internal port.

```sh
docker compose ps
pnpm docker:logs
pnpm docker:down
```

## Deploy to Railway

Deploy the repository root to three services in one Railway environment. Set
`FARAZ_DOCKER_TARGET` on each service to `immigration`, `immigration-admin`, or
`backend` to select its runtime image from the shared Dockerfile.

| Service             | Port   | Health check            |
| ------------------- | ------ | ----------------------- |
| `immigration`       | `3000` | `/`                     |
| `immigration-admin` | `3001` | `/healthz`              |
| `backend`           | `3333` | `/api/v1/system/health` |

Set `PORT` to the service's port. Set `API_HOST=::` and `API_PORT=3333` on the
backend. Both Next.js services use `API_BASE_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:3333`.
Attach a persistent volume at `/app/data` with `BLOG_DATA_DIR=/app/data` and
`RAILWAY_RUN_UID=0` on the backend so SQLite can write to the Railway volume.

Set `BLOG_ADMIN_PASSWORD` on the backend and reference it as
`${{backend.BLOG_ADMIN_PASSWORD}}` on `immigration-admin`. Both Next.js
services reach the backend over the private network. The website and admin use
public Railway domains. The admin requires the `editor` username and the
configured password.

To redeploy one service from this directory, use
`railway up --project <project-id> --environment production --service <service>`.

## Manage content

Use [Website content](http://127.0.0.1:3001/content) for homepage cards, navigation, forms and shared labels. Under **Detail pages**, choose a category, page and section to edit the full article, including images, questions, sources and search metadata. Each service card also opens its full page in the editor.

Open the [roadmap example](http://127.0.0.1:3001/content?section=guides&guide=services/roadmap) and select **Compare** to edit the two languages side by side. Review and publish the changes together. Edits override only the selected fields. The original Persian and English versions live in `libs/contracts/src/guides.fa.json` and `libs/contracts/src/guides.en.json`.

The [Knowledge Hub editor](http://127.0.0.1:3001/posts) manages articles, translations and approved case studies. The homepage carousel opens [regional article lists](http://127.0.0.1:3000/blog). Only published content whose release time has arrived appears in public results.

See [editorial publishing](docs/knowledge-hub.md) and [opportunity imports](docs/opportunity-management.md) for CSV formats and scheduling. The Docker volume
`blog-data` holds the SQLite database and uploaded images across container
rebuilds. For local development the database is in `apps/backend/.data`, or in
the directory specified by `BLOG_DATA_DIR`.

Set `BLOG_ADMIN_PASSWORD` in the root `.env` to enable sign-in with the username
`editor`. The same setting protects write endpoints on the backend. With the
password unset, the loopback-bound Docker stack opens the editor directly.

## Develop locally

```sh
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Stop the Docker stack before starting the host development servers on the default ports. Run one app with `pnpm nx dev immigration`, `pnpm nx dev immigration-admin`, or `pnpm nx dev backend`.

Use `apps/immigration/.env.local` and `apps/immigration-admin/.env.local` to override the server-only `API_BASE_URL`. Use `apps/backend/.env` to override the backend host, port, and Swagger toggle. Each app provides a matching `.env.example`.

## Check changes

```sh
pnpm check
pnpm nx graph
```

`pnpm check` runs formatting, lint with Nx boundaries, type checking, tests, and production builds. GitHub Actions also smoke-tests the three Docker services.

Run the shadcn CLI from `apps/immigration-admin` to add components, for example `pnpm dlx shadcn@4.23.0 add dialog`.

See [architecture and requirements](docs/architecture.md) for the dependency rules, environment variables, and requirements for extending the starter.
