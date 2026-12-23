# Getting Started with Clean DDD front POC

This project demonstrates the DDD and Clean Architecture concepts

**Stack:** Vite 8 · React 18 · TypeScript 5 (strict) · Vitest 5 · ESLint 9+ flat config. Node is pinned to 22 LTS via `.mise.toml` (mise).

## Clean Architecture, Domain Driven Design, Atomic Design

### Domain
In the domain directory you will find the domain entities (objects with a unique identity ) :
- Product : a Product entity.
- User : a User entity contains carts.
- Cart : a Cart contains orders.
- Order : an Order is linked to a Product.

Domain entities do not depend on anything (DDD and Clean Architecture). They are constructed with named-attribute options objects (`new Product({ name, qtyInStock, ... })`) instead of positional parameters, and every entity exposes its identity as `id?: UniqueId` with a uniform `isEqualTo`.

Business logic : entities are composed by value objects (objects without a unique identity such as Quantity, Product Name, etc.), contain methods, representing business logic with validation and mutation. Value objects implement a generic `ValueObject<T>` contract, so each one carries its own typed value (no `any`).

### Application
In the application (DDD denomitation of UseCases in Clean Architecture) you will find the use cases for mutating the domain entities.
They only depends on domain entities.
The use cases are factories with injected dependencies based on interfaces (here IUserRepository and IProductRepository) or other useCases.
These repository interfaces could be implemented with any infrastructure repository such as REST API server, Web Sockets, MongoDB, PostGreSQL, etc... here, for demo purpose, I have chosen in memory repositories.
It helps to not depend on any outside framework, tools, etc. and it is easier to test the domain business logic (entities and use cases).
Furthermore the change of any new framework, tool, library, outside technology, SHOULD NOT change the business logic domain implementation !

Note: the `User` → `UserControllerDto` mapping used by several use cases lives in a single place (`userToControllerDto` in `src/adapters/UserDto.ts`) instead of being copy-pasted inside each use case.

### Adapters
The various objects DTO (Data Transfer Object) used to convert outside object to/from domain. DTOs are also built with named-attribute options objects.

### Services
IOC (Inversion Of Control) is the only place where ALL the dependencies injections are done. It is very simple to change the implementation used for each interface or to inject a mockup configuration of services to test your business logic application.

#### services : Facade pattern
Here services is a Facade pattern to expose many services in a convenient way and injecting events emission to events listeners.

#### services : Observer pattern
I often use the observer pattern to trigger events in order for listeners to react.
For example, here, when a product/user is created, updated, etc. it triggers an event to request the new list in order to update the displayed information.
The event buses live in `src/services/observers.ts`: services import them from there and never import each other — only the composition root (`ioc.ts`) knows about both services.

### Frameworks (sometimes called Infrastructure)
In the framework directory you will find the repositories implementations and the UI implementation (here in ReactJS but you should implement Angular, VueJS, or even console command/display, etc... without changing any business logic).

#### Atomic Design
The UI components are distributed in Atoms (basic building blocks), Molecules (blocks composend by Atoms), Organisms (more complex components composed by Molecules/Atoms), Templates (design how blocks with a homogeneous concern should be displayed), pages (contains all the state logic and methods to provide data and mutation methods to templates. This is the only entry point in UI linked to services providing data and data mutation methods. All other components such as atoms, molecules and templates should not be linked to services and could be tested independently).

## Available Scripts

The project pins Node 22 and yarn 1.22 via mise — `cd` into the directory and the right tools are picked up automatically.

### `yarn dev`

Runs the app in the development mode with Vite (HMR).\
Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

### `yarn build`

Type-checks (`tsc --noEmit`) and builds the production bundle to `dist/`.

### `yarn preview`

Serves the production build locally.

### `yarn test` / `yarn test:watch`

Runs the vitest suites (domain value objects, order/ordering use cases, user use cases).

### `yarn lint`

ESLint flat config (typescript-eslint + react-hooks).

### `yarn audit`

Dependency vulnerability audit — currently **0 vulnerabilities**.
