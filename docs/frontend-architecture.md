# Frontend Architecture

## 1. Objective

This document is the high-level technical blueprint for the POS frontend application. It defines folder structure, data flow, tech stack, and module interaction rules so developers and coding agents can build consistently without turning the codebase into spaghetti code.

Scope:

- The frontend is a separate application from this Go backend repository.
- The current phase is UI slicing with realistic local dummy data.
- Backend integration happens in a later phase. The UI must be structured so integration can replace data sources without rewriting pages and presentational components.
- Source of truth:
  - `docs/design.md` — visual design system and UI/UX behavior.
  - `README.md` and `api-collection/` — backend API contract, features, and field validation.
  - This document — frontend technical architecture and module rules.
- A dedicated design folder for design-system implementation will be introduced later. Do not create it in this phase.

## 2. Technology Stack

Use the existing frontend project configuration when available.

- React.
- TypeScript (strict).
- Tailwind CSS.
- shadcn/ui.
- Radix UI primitives through shadcn/ui.
- Lucide React for icons.
- Inter for typography.
- React Router if already configured.
- React Hook Form for form state.
- Zod for local form validation and schema mirroring.

Do not add, replace, or upgrade dependencies without a clear requirement. If the existing project already uses an established alternative, follow the project configuration unless it conflicts with `docs/design.md`.

Do not introduce another UI framework, styling framework, or icon library.

## 3. Architecture Principles

### Feature-Based Architecture

Organize code by business feature. Each feature owns its pages, components, types, mock data, and local hooks when needed.

### Separation of Concerns

- Pages compose feature components and connect page-level state.
- Presentational components render UI and receive data through typed props.
- Feature hooks handle reusable UI state and data-source access.
- Mock data provides realistic data for slicing.
- Shared components provide reusable patterns without business logic.
- Data-source modules isolate mock data now and backend API calls later.

### Reusability

Reuse existing components first. Extract shared patterns only when used by multiple features. Avoid unnecessary abstractions and generic factories.

### Maintainability

- Keep files small and focused.
- Keep components atomic.
- Avoid oversized page components.
- Use explicit TypeScript types.
- Avoid `any`.
- Respect module boundaries. Features must not reach into another feature's internals.

## 4. Folder Structure

Adapt this structure to the existing frontend project rather than replacing its tooling or configuration.

    src/
    ├── app/
    │   ├── routes/
    │   └── providers/
    │
    ├── components/
    │   ├── ui/
    │   ├── shared/
    │   │   ├── page-header/
    │   │   ├── stat-card/
    │   │   ├── data-table/
    │   │   ├── search-input/
    │   │   ├── status-badge/
    │   │   ├── empty-state/
    │   │   └── confirm-dialog/
    │   │
    │   └── layout/
    │       ├── app-header/
    │       ├── app-navigation/
    │       ├── notification-menu/
    │       ├── profile-menu/
    │       └── app-layout/
    │
    ├── features/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── products/
    │   ├── categories/
    │   ├── orders/          # terms order + POS checkout workspace
    │   ├── payments/        # global order payments
    │   ├── inventory/       # adjustment stocks
    │   ├── debts/
    │   ├── notifications/
    │   ├── users/           # profile, store settings, password
    │   └── reports/         # placeholder only until backend supports reports
    │
    ├── hooks/
    ├── lib/
    ├── types/
    └── styles/

Each feature follows the same organization when applicable:

    features/products/
    ├── components/
    ├── pages/
    ├── data/
    │   └── products.mock.ts
    ├── hooks/
    └── types/
        └── product.types.ts

Do not create empty folders or unnecessary files. A future design-system folder is intentionally not part of this phase.

## 5. Data Flow and Module Interaction

### Data Flow

    route/page
      └── feature hook / page controller
            └── feature data source (mock now, API client later)
                  └── typed feature data / mock records
                        └── presentational components via props

Rules:

- Components receive typed data and callbacks through props.
- Components must not import mock files directly.
- Mock access belongs in the feature data layer and hooks.
- Pages may use feature hooks to load local data and manage page state.
- When backend integration arrives, replace the data source inside the feature; keep presentational components and page structure intact.
- Mapping from backend response shape to UI-only view models, if needed, happens inside the feature data layer, not inside components.

### Module Boundaries

- A feature must not import from another feature's `components/`, `pages/`, `data/`, or internal hooks.
- Cross-feature reusable behavior belongs in `components/shared`, `hooks`, `lib`, or shared `types`.
- `app/` and `components/layout` may compose feature entry points such as pages and the notification bell.
- Shared components must stay free of feature-specific business assumptions.
- Avoid circular dependencies between features, layout, and shared modules.
- Route files only wire routes and layouts; they do not contain page UI logic.

## 6. Component Conventions

### One Component Per TSX File

Every standard `.tsx` file contains one React component.

    product-list-page.tsx
    product-table.tsx
    product-table-row.tsx
    product-form-dialog.tsx

Small non-component helpers and types may remain in the same file. Move components into separate files when they become independent or reusable.

### Naming

- React components: PascalCase.
- Filenames: kebab-case.
- Feature folders and route segments: lowercase/kebab-case.

### Responsibilities

- Page components: compose sections, connect local state, handle page-level interactions.
- Presentational components: render UI, receive data via props, expose callbacks.
- Shared components: reusable patterns, no feature-specific business assumptions.
- Layout components: shell, header, navigation, notification menu, profile menu.

## 7. Mock Data and Types

All UI data in this phase comes from local mock data. Mock data must follow the backend's data structures and field semantics so future integration does not require reshaping the UI.

### Mock Data Rules

- Place mock files in the owning feature's `data/` folder.
- Keep mock data outside UI components.
- Match backend field names and enum values where practical. If the UI uses camelCase view models, map them explicitly in the feature data layer and document the mapping.
- Do not invent fields that do not exist in the backend or `docs/design.md`.
- Use consistent IDs across related datasets.
- Use realistic Indonesian POS data, Rupiah values, product names, and store information.
- Use consistent status values from the backend enums.
- No API calls, fetch wrappers, or HTTP clients in this phase.

Product example aligned with backend fields:

    export interface Product {
      id: string;
      name: string;
      barcode: string;
      image_url: string;
      harga_modal: number;
      harga_jual: number;
      stok: number;
      stok_minimum: number;
      satuan: string;
      aktif: boolean;
      category_id: string;
    }

- No `sku` field: backend products do not have SKU.
- `barcode` is a required string.
- `image_url` is optional URL text, represented as an empty string when absent.
- Low stock and out-of-stock are derived in UI from `stok`, `stok_minimum`, and `aktif`; they are not separate backend fields.

Other entities follow the same principle: mock fields and enums mirror backend responses or backend DTOs used by the corresponding screen. Dashboard mocks follow the dashboard summary data shape; do not invent comparison/trend metrics that the backend does not provide.

## 8. State Management

Use local React state for UI interactions:

- Dialog open/close.
- Selected tabs.
- Search input.
- Category filters.
- Date range selection.
- Table pagination and sorting.
- Product cart.
- Form values.
- Notification popover visibility only.

Use shared state only when multiple components genuinely need the same state. Do not introduce global state libraries unless the existing project already requires them.

Do not model notification read/unread state or dismissals; backend notifications are derived and stateless.

## 9. Forms

Use the existing form setup. Preferred stack:

- React Hook Form.
- Zod.
- shadcn/ui form components.

Rules:

- Zod schemas mirror backend DTO validation and normalization rules.
- Backend remains the source of truth for field names, required/optional rules, limits, enums, and normalization.
- UI behavior around forms follows `docs/design.md`, including draft-only order updates, cash vs QRIS payment actions, product image URL behavior, and password token rotation expectations when integration exists.
- Form submission in this phase simulates local success/loading feedback only. Do not send data to a backend.
- Backend error responses do not contain per-field error maps; future integration should show client-side validation inline and use backend `message` as toast fallback.

## 10. Tables and Data Display

Use reusable table patterns, but only expose controls supported by the backend for each page.

- Products: search, category filter, active/low-stock filters, sorting, pagination.
- Categories: no backend search/sort/pagination controls; client-side optional only for small datasets.
- Adjustment Stocks: optional product filter, pagination; no search/sort.
- Orders: customer search, status filter, pagination; no sort.
- Debts: customer search, status filter, pagination; no sort.
- Payments: status/metode/order filter, pagination; no search/sort.
- Order Payments: no pagination; show all payments for the order.

Tables must support empty, loading, error, and disabled states. Do not build an overly generic data-table abstraction unless multiple features genuinely need the same complexity.

## 11. Routing

Follow the existing router configuration. Organize routes by feature and keep navigation aligned with backend capabilities.

    /login                   # outside the App shell
    /dashboard
    /orders/new              # POS / Kasir checkout workspace
    /orders
    /orders/:id
    /payments                # global order payment list
    /payments/:id
    /products
    /categories
    /inventory
    /inventory/adjustments
    /debts
    /debts/:id
    /profile
    /settings                # store settings
    /reports                 # disabled/hidden placeholder until reports API exists

Rules:

- Do not use `/transactions` as a parallel concept; use `/payments` to match the backend and `docs/design.md`.
- POS / Kasir navigation points to `/orders/new`.
- Notifications are opened from the header bell; they do not need a dedicated route.
- Profile Menu contains My Profile (`/profile`), Store Settings (`/settings`), Change Password, and Logout.
- Reports stays hidden or disabled, or shows a placeholder that clearly states reports are not available yet.
- Login is a local mock flow in this phase. Do not implement JWT authentication, refresh tokens, or production route guards. The mock flow must not be represented as production authentication.
- Unknown routes show a clear not-found state inside or outside the shell as appropriate.

## 12. API Integration Boundary

Do not implement backend integration in this phase:

- No Axios or Fetch calls.
- No HTTP clients or API service layer.
- No request/response interceptors.
- No JWT, refresh-token, or session handling.
- No backend mutations.

Do not create speculative API adapters or duplicate backend contracts. Keep components dependent on typed props and feature-local data. The future integration boundary is the feature data-source layer, not the components.

## 13. Icons and UI Components

- Use shadcn/ui for standard components.
- Use Radix primitives through shadcn/ui.
- Use Lucide React for all icons; do not mix icon libraries.
- Use Tailwind CSS and semantic design tokens from `docs/design.md`.
- Prefer existing UI primitives before building custom components.
- Follow the design system for colors, typography, spacing, radius, and shadows.

## 14. Styling Conventions

- Use Tailwind CSS.
- Follow `docs/design.md` for tokens, typography, spacing, radius, and component states.
- Use semantic tokens; avoid arbitrary colors and excessive custom CSS.
- Keep responsive behavior consistent with desktop-first POS workflows and the tablet/mobile rules in `docs/design.md`.
- Avoid inline styles unless a dynamic value cannot be represented cleanly with classes.

Do not introduce another styling framework.

## 15. Code Quality

- TypeScript strict mode; avoid `any`.
- Keep imports consistent with existing project conventions.
- Keep components small and single-purpose.
- Avoid duplicate components and premature abstractions.
- No cross-feature internal imports.
- Do not modify unrelated files.
- Use clear names for props, callbacks, hooks, and mock records.
- Avoid unnecessary comments; comments explain non-obvious decisions only.

## 16. Future Backend Integration

Integration should be possible without rewriting UI components:

1. Replace feature mock data sources with API-backed data sources.
2. Map backend responses to feature types inside the data layer where needed.
3. Connect page-level loading and error states.
4. Connect form submissions and mutation feedback.
5. Implement auth/session behavior per `docs/design.md` and backend contract.

Do not prematurely implement this integration. Keep component props and feature types stable so this swap is localized.

## 17. Development Priority

1. Application foundation and providers.
2. Shared layout, navigation, notifications header, profile menu, and mock login.
3. Dashboard.
4. Master data: products and categories.
5. POS checkout workspace and orders.
6. Payments and order payment history.
7. Inventory adjustment stocks.
8. Debts and debt payments.
9. Profile/store settings and reports placeholder.

The goal is a complete, consistent, maintainable frontend prototype using dummy data shaped like the backend contract.
