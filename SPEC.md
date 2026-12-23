# SPEC — clean-ddd-front-poc: Vite migration, React 18, dependency cleanup, DDD deep refactor

## 1. Objective

The project is a proof of concept demonstrating **Clean Architecture + DDD + Atomic Design** in a frontend.
Two goals for this iteration:

1. **Eliminate the dependency vulnerability backlog.** Root cause: `react-scripts@4` (CRA, EOL) drags in an
   ancient webpack/transitive tree (webpack-dev-server, pbkdf2, form-data, shell-quote, tar, etc.).
   Fix = replace the toolchain with **Vite** (decision: user-confirmed), upgrade to **React 18**, and pin any
   remaining vulnerable transitives with yarn `resolutions` until `yarn audit` is clean.
2. **Deep-refactor the DDD/clean-architecture layers** to remove the mistakes found during review
   (wrong types, ordering bug, positional-arg constructors, cross-module coupling, weak typing).

Target audience: the author (learning showcase) and reviewers of the POC. The codebase itself is the deliverable:
it must *demonstrate* correct dependency direction, not just compile.

## 2. Capability map (Phase 0)

Independently testable capabilities. Dependency direction = "may import from". Build order is topological.

| id | capability | modules touched | depends on |
|----|-----------|-----------------|------------|
| C1 | toolchain-foundation | `package.json`, `vite.config.ts`, `index.html`, `tsconfig.json`, `.mise.toml`, `src/vite-env.d.ts` | — |
| C2 | dependency-hygiene | `package.json` (resolutions), `yarn.lock` | C1 |
| C3 | domain-core | `src/domain/*` | — (pure TS, no framework) |
| C4 | ports-and-dto | `src/adapters/*` | C3 |
| C5 | use-cases | `src/application/**` | C3, C4 |
| C6 | services-events | `src/services/*` | C5 |
| C7 | frameworks-ui | `src/frameworks/UI/**`, `src/index.tsx`, `public/` | C1, C6 |
| C8 | tests | `src/tests/*`, vitest setup | C3–C7 |

**Rule (the whole point of the POC):** imports may only point *inward-down* this table.
`domain` imports nothing outside `domain`. `application` imports `domain` + `adapters` (ports/DTOs) only.
`frameworks/UI` may import `services` (the only UI↔application bridge, via `src/services/ioc.ts`).

## 3. Commands

Package manager stays **yarn 1 classic** (repo already has `yarn.lock` v1; Dependabot works with it).
Node pinned to **22 LTS** via `.mise.toml` (current default node is a v27 alpha — Vite wants a supported LTS).

| command | does |
|---------|------|
| `yarn` | install (with resolutions applied) |
| `yarn dev` | Vite dev server (HMR) on :5173 |
| `yarn build` | `tsc --noEmit && vite build` → `dist/` |
| `yarn preview` | serve the production build locally |
| `yarn test` | vitest run (jsdom env, globals on) |
| `yarn test:watch` | vitest watch |
| `yarn lint` | eslint 9 flat config (typescript-eslint + react-hooks) |
| `yarn audit` | must report **0 vulnerabilities** (gate, see §7) |

Removed: `start`, `build`, `test`, `eject` (CRA scripts). `eslintConfig` block in package.json removed (replaced by flat config).

## 4. Project structure (target)

```
clean-ddd-front-poc/
├── .mise.toml                 # node = "22"
├── index.html                 # moved from public/ (Vite convention), script src → /src/index.tsx
├── vite.config.ts             # @vitejs/plugin-react + vitest config (jsdom, globals)
├── eslint.config.js           # flat config: typescript-eslint recommended + react-hooks
├── tsconfig.json              # target ES2020, moduleResolution "bundler", strict stays on
├── public/assets/             # unchanged (served at /assets/* — same URLs as before)
├── src/
│   ├── domain/                # value objects + entities. ZERO imports outside domain/
│   ├── adapters/              # ports (IUserRepository, IProductRepository, IUniqueIdGenerator) + DTOs
│   ├── application/           # use cases. imports domain + adapters only
│   ├── services/              # facades + observers + ioc (composition root)
│   ├── frameworks/UI/         # atomic design: atoms/molecules/organisms/templates/pages
│   ├── tests/                 # vitest suites (domain + application level)
│   ├── index.tsx              # createRoot entry
│   └── vite-env.d.ts          # replaces react-app-env.d.ts
└── SPEC.md
```

Folder layout otherwise unchanged — the existing `domain/application/adapters/services/frameworks`
split already matches the README and is kept.

## 5. Code style & architecture decisions

### 5.1 Toolchain (C1, C2)
- `vite@^8`, `@vitejs/plugin-react@^6` (plugin-react 6 requires vite ^8), `vitest@^5`, `jsdom@^31`,
  `typescript@^5.9` (typescript-eslint 8.x requires TS <6.1, so TS 7 is deliberately avoided), `react@^18.3`, `react-dom@^18.3`,
  `@testing-library/react@^16`, `@testing-library/dom@^10`, `@testing-library/jest-dom@^8`, `@testing-library/user-event@^14`,
  `eslint@^10` + `@eslint/js` + `typescript-eslint@^8` + `eslint-plugin-react-hooks@^7`,
  `uuid@^14` (v8.3.2 is flagged), `web-vitals@^1` kept. Node pinned to 22.23.5 (jsdom 31 requires >=22.22.2).
- `react-scripts`, `@types/jest`, `@types/node@12`, `@types/react*17` removed.
- After migration run `yarn audit`; any remaining vulnerable transitive gets a `resolutions` entry
  (expected leftovers are few — the CRA tree was the source of nearly all alerts).
- `tsconfig`: `target: ES2020`, `moduleResolution: "bundler"`, `jsx: react-jsx`, `strict: true` **kept**.
- `index.tsx`: `createRoot` (React 18). Remove `reportWebVitals` CRA wiring if it breaks; keep `web-vitals` import only if it works under Vite, else drop it (it is not part of the POC's purpose).

### 5.2 Domain (C3) — deep refactor
- **Generic value objects.** `interface ValueObject<T> { value: T; ... }`; each VO keeps its own typed
  `validate`. No more `value: any`.
- **Fix `URLString.isEqualTo(valueToCheck: LastName)`** → `URLString`.
- **Options-object constructors for entities** (replaces 5–6 positional params, which are error-prone —
  `new User(userName?, id?, password?, ...)`):
  `new Product({ name, qtyInStock, id?, picture? })`, `new User({ userName, password?, firstName?, lastName?, carts?, id? })`,
  `new Cart({ id?, creationDate?, orders? })`, `new Order({ product, qty, id? })`.
- **Consistent identity**: all four entities expose `id?: UniqueId`; `isEqualTo` implemented uniformly
  via `UniqueId.isEqualTo` (not ad-hoc `?.value ===` mixes).
- `Order` constructor keeps its "product and qty are mandatory" validation.
- Value-object validation rules unchanged (username ≥5, password policy, product name ≥4 w/ letter, qty ≥ 0).

### 5.3 Adapters: ports + DTOs (C4)
- DTOs get the same options-object constructors as entities: `new UserControllerDto({ id?, userName?, ... })`.
  All call sites (application, services, UI, tests) updated accordingly.
- Ports (`IUserRepository`, `IProductRepository`, `IUniqueIdGenerator`) stay in `adapters/` — they already
  act as the hexagonal port layer; README wording gets a one-line clarification.
- Result-type helper (`IsErrorUserResult` etc.) unchanged.

### 5.4 Application / use cases (C5)
- **Fix the `addOrder` ordering bug**: currently product stock is decremented and persisted *before* the
  cart existence check → an invalid cart id silently consumes stock. New order of operations:
  1. load user, 2. find cart (throw if missing), 3. load product, 4. decrement stock, 5. persist product,
  6. add/merge order in cart, 7. persist user.
- Remove `console.log(response)` from `updateProduct.ts`.
- **Extract the repeated domain→DTO mapping.** The same ~25-line `User`→`UserControllerDto` mapping is copy-pasted
  in `addUser`, `updateUser`, `addCart`, `addOrder`. Add one mapper in `adapters`
  (`userToControllerDto(user: User): UserControllerDto`) and use it everywhere. Domain stays unaware of it.
- Use-case signatures (function shapes exposed by `make*`) unchanged — they are the public API of the layer.

### 5.5 Services & events (C6)
- **Break the service→service coupling**: `userService.ts` currently imports `productObserver` from
  `productService.ts`. Move observer creation to `src/services/observers.ts` (one module, both observers),
  import from there. No module imports another *service*; only `ioc.ts` knows about all of them.
- Observer pattern, facades, and `ioc.ts` composition-root role unchanged (they are correct and are the POC's point).

### 5.6 Frameworks/UI (C7)
- React 18 `createRoot`; components otherwise keep atomic design as-is (they are sound: pages own state,
  templates/organisms/molecules/atoms are presentational).
- All DTO constructor call sites in UI updated to options-object form.
- CSS and asset URLs unchanged (`/assets/*.jpg` keeps working via `public/`).

### 5.7 Naming/style conventions (existing, kept)
- 4-space indent, double quotes in TS (as today), PascalCase components, camelCase files for domain,
  kebab/camel mix in UI kept as-is. No formatter enforcement added (out of scope).

## 6. Testing strategy

- **Runner**: vitest (jsdom environment, `globals: true`) replacing CRA/jest. Existing two suites
  (`src/tests/order.test.ts`, `user.test.ts`) are ported as-is in spirit (same assertions, new constructor form).
- **Layers tested** (matching the architecture):
  - domain: value-object validation rules (username length, password policy, product name, negative qty throws),
    entity equality, `Cart.addOrder` duplicate rejection.
  - application: existing user/order use-case tests + **new regression test for the addOrder ordering bug**
    (ordering into a non-existent cart must throw AND leave stock untouched).
- No UI component tests added (none exist today; keeping scope to the two goals).
- Gate: `yarn test` green, `tsc --noEmit` clean.

## 7. Boundaries

**Always:**
- Imports point inward only, per the capability table (§2). `domain/` has zero imports from outside `domain/`.
- `tsc --noEmit` (strict) passes; `yarn test` passes; `yarn audit` reports 0 vulnerabilities before completion.
- Business validation rules (username/password/name/qty) keep their exact current messages — tests assert them.
- Atomic design layering in UI: only `pages/` touches `services`.

**Ask first:**
- Any new runtime dependency not listed in §5.1.
- Any change to the folder structure beyond what §4 lists.
- Any change to a domain entity's public behavior beyond §5.2 (e.g. new validation rules).
- Deleting or weakening an existing test assertion.

**Never:**
- No state-management library (redux/zustand/etc.) — local state + observers is the demonstrated pattern.
- No `any` in `domain/` or `application/` (UI may use it only where the current code already does, e.g. error catches).
- No `@ts-ignore`/`@ts-nocheck`, no disabled lint rules to force green.
- No relaxing `strict: true` in tsconfig.
- No committing `node_modules`, `dist/`, or lockfile churn unrelated to the migration.

## 8. Acceptance criteria

1. `yarn audit` → 0 vulnerabilities; every package in the original alert list is either gone, upgraded, or resolved.
2. `yarn dev` serves the app with HMR; `yarn build` produces `dist/`; `yarn preview` serves it; product images load.
3. `yarn test` passes (ported suites + new value-object and addOrder regression tests).
4. `yarn lint` passes with no suppressed rules.
5. DDD mistakes fixed: URLString type, addOrder ordering, console.log, observer cross-coupling, positional constructors, `value: any`.
6. README updated to describe the Vite commands and the corrected architecture notes.
