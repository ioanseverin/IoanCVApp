# Plan: Establish the React App and Typed API Client

## Summary

Create a standalone React 18 + TypeScript + Vite frontend under `frontend/`, with React Router route destinations, Tailwind styling, a typed fetch client for the API contracts already implemented by the backend, and explicit request/loading/error states. Keep this story to frontend foundation and integration seams; do not implement the public page features or admin authentication/CRUD behavior assigned to later stories. User confirmed foundation-only routes, native fetch with local React state, and npm.

## User Story

As a developer, I want a React, TypeScript, and Vite frontend with routing and a typed API client, so that public and admin experiences can use consistent contracts with the backend.

## Metadata

| Field | Value |
|---|---|
| Type | NEW_CAPABILITY |
| Complexity | MEDIUM |
| Projects / Systems | New `frontend/` Vite application; existing ASP.NET Core API contract; README |
| Jira Issue | IOANCVAPP-15 (ST-08) |

## Scope

### In

- Scaffold a React 18, TypeScript, Vite, React Router, and Tailwind app under `frontend/`.
- Register About (`/`), Experience (`/experience`), Projects (`/projects`), login (`/login`), and admin (`/admin`) destinations, plus a not-found route. Keep destinations as minimal placeholders.
- Add TypeScript models and fetch methods for the existing public profile, experience, projects, and admin login contracts.
- Configure the API base URL with a public, environment-specific `VITE_API_BASE_URL`; provide an example environment file without credentials.
- Surface HTTP/network failures as typed errors and provide an explicit loading/data/error state pattern for UI consumers.
- Add focused route and API-client tests; document frontend setup and environment configuration in `README.md`.

### Out

- Implementing the About, Experience, or Projects page functionality (ST-09, ST-10, ST-11).
- Login form behavior, token storage, protected routes, or logout/session handling (ST-12).
- Admin content CRUD pages or API endpoints (ST-13 onward).
- Backend DTO, endpoint, database, migration, authentication, deployment, or CORS-policy changes.
- CI/CD or hosting setup.

## Repository Findings and Patterns

There is no frontend directory, `package.json`, TypeScript/Vite/Tailwind configuration, Node version declaration, or frontend test setup. The `.NET` solution is separate from the proposed React project. No shared repository package-manager convention exists; this plan proposes npm and a committed lockfile for reproducible installs.

| Category | File:Lines | Pattern |
|---|---|---|
| PROJECT / DEPENDENCIES | `backend/src/IoanCvApp.Api/IoanCvApp.Api.csproj:4-5,19` | API targets `net9.0` and references Application and Infrastructure. |
| PROJECT / DEPENDENCIES | `backend/src/IoanCvApp.Application/IoanCvApp.Application.csproj:4,12` | Application references Domain and targets `net9.0`. |
| PROJECT / DEPENDENCIES | `backend/src/IoanCvApp.Infrastructure/IoanCvApp.Infrastructure.csproj:4-5,14,18` | Infrastructure references Application and Domain, uses EF Core SQLite 9, and targets `net9.0`. |
| NAMING / TYPES | `backend/src/IoanCvApp.Application/Dtos/ContentDtos.cs:3-26` | API data is represented by explicit records; optional URL fields are nullable and list fields use `IReadOnlyList<string>`. |
| ERRORS / API | `backend/src/IoanCvApp.Api/Controllers/PublicController.cs:10-42` | Public endpoints use `/api/public`; absent profile returns 404 `ProblemDetails`, while empty lists return 200. |
| ERRORS / API | `backend/src/IoanCvApp.Api/Controllers/AuthController.cs:27-58` | Login is `POST /api/auth/login`; invalid/unavailable authentication responses use `ProblemDetails`. |
| CONTRACTS | `backend/src/IoanCvApp.Api/Contracts/LoginRequest.cs:6-15`; `LoginResponse.cs:1-6` | Login request requires username/password; response contains access token and expiry. |
| CONFIGURATION | `backend/src/IoanCvApp.Api/Program.cs:87-92,164-166` | CORS uses the configured `Frontend` policy; CORS runs before authentication and authorization. |
| TESTS | `backend/tests/IoanCvApp.Api.Tests/PublicEndpointTests.cs:9-45,83-95` | xUnit API integration tests verify empty responses, DTO content, ordering, and OpenAPI. |
| TEST ISOLATION | `backend/tests/IoanCvApp.Api.Tests/TestApiFactory.cs:60-78` | API tests override persistence with an isolated in-memory SQLite connection. |
| DOCS / RUN | `README.md:42-44,59-61,92,95` | README documents .NET validation, public routes, and local CORS origin `http://localhost:5173`. |
| IGNORE RULES | `.gitignore:11-15,26-27` | Node build output is ignored; `.env` and `.env.*` are ignored, so a safe committed `.env.example` needs an explicit exception. |

**Proposed frontend conventions (no existing precedent):** native `fetch` rather than adding Axios, local React state rather than a global state library, explicit TypeScript API models, and Vitest with React Testing Library for the new Vite app. Use a typed `ApiError` for non-success/network failures; do not turn failures into empty success values. Jira IOANCVAPP-15 remains To Do, while its ST-02 prerequisite is complete. Current branch `main` contains the unified implementation workflow; no frontend has been added.

## Architecture and Dependency Direction

Existing .NET project references remain unchanged:

- `IoanCvApp.Api` → `IoanCvApp.Application` and `IoanCvApp.Infrastructure`
- `IoanCvApp.Application` → `IoanCvApp.Domain`
- `IoanCvApp.Infrastructure` → `IoanCvApp.Application` and `IoanCvApp.Domain`

The new frontend is outside the .NET solution and has no project reference to .NET assemblies. It consumes the API over HTTP/JSON and mirrors the existing DTOs in TypeScript. `VITE_API_BASE_URL` is public build-time configuration, never a secret; CORS continues to be configured by the existing API policy. Use React's local component/hook state for request status; no global state or data-fetching dependency is required for this foundation.

## Files and Projects

| Path | Action | Purpose |
|---|---|---|
| `frontend/package.json`, `frontend/package-lock.json` | CREATE | Pin React 18 and add Vite, TypeScript, React Router, Tailwind, Vitest, and React Testing Library scripts/dependencies. |
| `frontend/index.html`, `frontend/vite.config.ts`, `frontend/tsconfig*.json` | CREATE | Vite entry, development configuration, and strict TypeScript build configuration. |
| `frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/src/app/` | CREATE | Bootstrap the SPA, register the required destinations and not-found route, and provide minimal route placeholders. |
| `frontend/src/index.css` and Tailwind configuration as required by the selected Tailwind version | CREATE | Import Tailwind and provide the minimal application stylesheet. |
| `frontend/src/api/types.ts`, `client.ts`, `content.ts` | CREATE | Mirror backend request/response models and expose typed API methods for public reads and login. |
| `frontend/src/api/useApiResource.ts` | CREATE | Provide a reusable loading/data/error state surface for route pages without introducing global state. |
| `frontend/src/**/*.test.ts(x)` | CREATE | Verify route registration, API URL construction, typed success responses, and explicit HTTP/network failures. |
| `frontend/.env.example` | CREATE | Document the non-secret `VITE_API_BASE_URL` setting for local setup. |
| `.gitignore` | UPDATE | Add `!frontend/.env.example` after `.env.*` so only the safe frontend template is unignored. |
| `README.md` | UPDATE | Document Node/npm prerequisites, frontend install/run/build/test commands, API base URL, CORS origin, and route destinations. |

## Ordered Tasks

### 1. Scaffold the standalone frontend

- **Changes**: Create the Vite React 18 + TypeScript app, strict type-check/build scripts, Tailwind styling, npm lockfile, and test runner setup. Use package versions compatible with React 18 and the selected Vite/Node runtime; record the supported Node prerequisite in the README.
- **Pattern / dependency**: Proposed; no frontend tooling convention exists. Keep this app separate from `backend/IoanCvApp.sln`.
- **Validation**: `npm ci`, `npm run typecheck`, `npm run test -- --run`, `npm run build` from `frontend/`.

### 2. Register route destinations

- **Changes**: Configure React Router for `/`, `/experience`, `/projects`, `/login`, and `/admin`, with minimal, clearly named placeholder screens and a not-found route.
- **Pattern / dependency**: Uses React Router as required by IOANCVAPP-15; select a compatible version. The admin destination is not an authorization boundary; ST-12 owns protected-route behavior.
- **Validation**: Route tests render each path and verify it resolves to its intended placeholder; include a not-found case.

### 3. Add typed API models, client, and request states

- **Changes**: Mirror `ProfileDto`, `ExperienceEntryDto`, `ProjectDto`, `LoginRequest`, and `LoginResponse` in TypeScript. Add environment-configured fetch helpers for the three public GET endpoints and `POST /api/auth/login`, including correct request JSON, typed response results, and typed errors for HTTP, ProblemDetails, network, malformed JSON, or missing configuration failures. Add a reusable hook/state pattern exposing loading, data, and error to UI consumers.
- **Pattern / dependency**: Derive paths and field names from the existing API controllers/contracts; represent `DateOnly` values as ISO date strings and nullable DTO properties as null-capable fields consistent with the wire contract. Login response uses `accessToken` and `expiresAtUtc`. TypeScript typing does not validate JSON at runtime; do not claim otherwise. Do not store credentials or tokens; login is only a typed request at this stage.
- **Validation**: Unit tests cover configured base-URL targeting, endpoint paths, login body, representative successful JSON shapes, 404/401 ProblemDetails, malformed JSON, network failure, and loading/error state transitions via a test component. Ensure cancellation/unmount does not surface a false user-facing failure or update stale state.

### 4. Document setup and validate integration boundaries

- **Changes**: Update README for the new project structure and frontend commands. Add the `.env.example` ignore exception, and explain local API configuration using the existing CORS origin `http://localhost:5173`. Do not change backend CORS or endpoint behavior.
- **Pattern / dependency**: README already documents the API URL and CORS configuration. The example environment file must contain only a non-secret API URL.
- **Validation**: Generate the lockfile during scaffolding; then from `frontend/`, run `npm ci`, `npm run typecheck`, `npm run test -- --run`, and `npm run build`. Run `dotnet test backend\IoanCvApp.sln` to ensure existing API contracts/tests remain healthy. Smoke-test each route and one browser-origin public API read using an isolated disposable test database and explicit local CORS configuration; do not rely on placeholder pages issuing a request.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Browser requests are rejected by CORS in local or deployed environments. | Document the Vite origin and API base URL together; retain the API's explicit allowlist and do not broaden CORS in this story. |
| `VITE_` values are exposed in the built client. | Use the variable only for the public API origin; never put credentials, JWTs, or secrets in frontend environment variables. |
| TypeScript models drift from backend DTOs. | Derive the models from the cited C# records and exercise expected wire names/shapes in client tests; do not add a generator or backend changes without a separate decision. |
| A placeholder `/admin` route is mistaken for protected admin access. | Keep it explicitly a route destination only; leave login/session/protected-route behavior to ST-12, and rely on API authorization for any future writes. |
| `.env.example` remains ignored or a real environment file is committed. | Add a narrow negation for `frontend/.env.example`; retain the existing ignore for `.env.*` and ensure only the non-secret URL is in the template. |
| Node/Vite compatibility is unclear because the repository has no Node version declaration. | Select a supported Node version compatible with the locked Vite release and document it alongside `npm ci`; do not change the .NET SDK selection. |
| Development API startup migrates and seeds its configured SQLite database. | Use a task-specific disposable SQLite database and explicit loopback CORS configuration for smoke testing; never start against a shared or existing developer database. |

## Validation

After adding the frontend scripts, run from `frontend/`:

```powershell
npm ci
npm run typecheck
npm run test -- --run
npm run build
```

Then run the existing backend API tests from the repository root:

```powershell
dotnet test backend\IoanCvApp.sln
```

Smoke check: start the API with a task-specific disposable SQLite database, explicitly configure the loopback frontend CORS origin, and start Vite with the documented `VITE_API_BASE_URL`. Verify all five route destinations render; separately make a browser-origin public API request and verify its response and CORS behavior. The placeholder screens need not perform requests; exercise the request-state UI via the test component. Development startup migrates and seeds only the disposable database. Do not alter a shared database.

## Acceptance Criteria

- Clean frontend dependency installation and TypeScript/Vite production build succeed.
- About, Experience, Projects, login, and admin destinations are registered.
- API calls target the environment-configured base URL without frontend credentials/secrets.
- TypeScript models align with existing backend DTO and login contracts.
- API loading and failure states are explicit and available to route UI.
- Focused frontend tests and existing backend API tests pass.
- README explains setup and configuration; no adjacent page/auth/CRUD feature is implemented.

## Plan persistence

This session plan is the current review artifact. Once implementation is authorized and plan-mode repository restrictions no longer apply, save the approved plan to `.agents/plans/st-08-react-frontend.plan.md` before executing it; the repository plan skill requires this location. No repository files were changed during planning.
