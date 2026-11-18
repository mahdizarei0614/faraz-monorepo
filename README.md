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
