# POS Application — UI/UX Design System

## 1. Design Reference

Use the provided POSNova dashboard screenshot as the primary visual reference. (The screenshot asset is not stored in this repository yet; until it is added, use the visual direction described below as the reference.)

The application should follow the same visual direction:

- Modern and minimal.
- Clean white interface.
- Light gray application background.
- Blue primary accent.
- Horizontal top navigation.
- Rounded cards and containers.
- Subtle borders and shadows.
- Clean typography hierarchy.
- Information-focused dashboard.
- Professional POS management interface.

The screenshot is a visual reference, not a requirement to copy its branding, logo, data, or exact content.

Adapt its visual language to the actual POS business requirements.

## 2. Design Principles

### Consistency

All pages must use the same visual language, spacing, typography, colors, and component patterns.

### Simplicity

Avoid unnecessary UI elements, decorative components, and excessive visual complexity.

### Efficiency

Prioritize fast access to frequently used POS operations.

### Clarity

Financial values, product information, stock levels, and payment statuses must be easy to understand.

### Reusability

Build reusable components and avoid duplicated UI implementations.

## 3. Technology

Use the following UI stack:

- Tailwind CSS for styling.
- shadcn/ui for UI components.
- Radix UI for accessible primitives through shadcn/ui.
- Lucide React for icons.
- Inter for typography.

The frontend is a separate application; this repository (`jaga-warung-go`) only contains the Go backend and does not include frontend dependencies or configuration. When the frontend is created, add the stack above to its own dependencies.

Do not introduce another UI framework.

## 4. Color System

Use a light theme.

### Design Tokens

| Token            | Color   | Usage                                 |
| ---------------- | ------- | ------------------------------------- |
| Primary          | #3478E5 | Primary actions and active navigation |
| Background       | #F7F8FA | Application background                |
| Card             | #FFFFFF | Cards and panels                      |
| Foreground       | #171717 | Primary text                          |
| Muted            | #F1F3F5 | Secondary backgrounds                 |
| Muted Foreground | #858B96 | Secondary text                        |
| Border           | #E7E9ED | Borders and separators                |
| Success          | Green   | Successful states                     |
| Warning          | Amber   | Warning states                        |
| Destructive      | Red     | Errors and destructive actions        |

### Color Rules

- Use neutral colors for most UI elements.
- Use blue for primary actions and active states.
- Use green for successful operations.
- Use amber for warnings and low-stock indicators.
- Use red for destructive actions and failed states.
- Avoid introducing arbitrary colors.
- Use CSS variables compatible with shadcn/ui.
- Support semantic color tokens rather than hardcoding colors inside components.

## 5. Typography

Font family: Inter.

| Element       | Font Size | Weight |
| ------------- | --------: | ------ |
| Page Title    |      28px | 600    |
| Section Title |      18px | 600    |
| Card Title    |      14px | 500    |
| Body          |      14px | 400    |
| Table Header  |      13px | 500    |
| Description   |      13px | 400    |
| Metadata      |      12px | 400    |
| KPI Value     |   28–36px | 600    |

Use tabular numbers for:

- Currency.
- Product prices.
- Quantities.
- Statistics.
- Transaction totals.

Use consistent line heights and avoid excessive font sizes.

## 6. Spacing and Shape

### Spacing

Use a consistent spacing scale based on Tailwind's spacing system.

Recommended:

- 4px: compact spacing.
- 8px: small spacing.
- 12px: component spacing.
- 16px: standard spacing.
- 20px: section spacing.
- 24px: card and page spacing.
- 32px: major section spacing.

### Border Radius

| Component | Radius       |
| --------- | ------------ |
| Cards     | 16px         |
| Dialogs   | 16px         |
| Buttons   | 10px         |
| Inputs    | 10px         |
| Dropdowns | 10px         |
| Badges    | Full rounded |

### Shadows

- Prefer subtle shadows.
- Use borders to define component boundaries.
- Avoid heavy shadows and excessive elevation.

## 7. Application Layout

Use a horizontal top navigation layout inspired by the reference screenshot.

### Main Structure

    App
    ├── AppHeader
    │   ├── Brand
    │   ├── Navigation
    │   ├── Notifications (from `GET /notifications`; derived, no read/unread state)
    │   └── ProfileMenu
    │
    └── MainContent
        ├── PageHeader
        └── PageContent

### Navigation Items

Primary navigation:

- Dashboard
- POS / Kasir
- Orders
- Payments
- Inventory
- Reports (future placeholder; hide or disable until backend reports endpoint exists)

Additional navigation:

- Products
- Categories
- Debts

Products and Categories can be grouped under a Catalog menu. Notifications is a header bell (not a navigation item). Profile, Store Settings, Change Password, and Logout live in the Profile Menu and are not repeated in navigation.

### Backend Capability Boundaries

The Go backend is the contract source of truth. Use `README.md` and `api-collection/` for endpoint paths and payloads; this document only records design and UI implications.

- Dashboard and Reports: dashboard summary is available; there is no dedicated reports endpoint, so hide or disable Reports until one exists.
- Orders and POS: an order can only be updated or paid while status is `draft`; creating a payment moves it to `pending_payment`.
- Payments: the global Payments view lists order payments only, scoped to the logged-in user. Debt payments stay inside the Debts module. Per-order payment history is also shown on the order detail.
- Payment actions: cash payments are completed manually; QRIS completion comes from gateway sync or webhook. QRIS creation requires a whole-number total. Payment action responses include both the updated `payment` and `order`; refresh both in the UI.
- Products: `image_url` is URL text only, with no upload or storage endpoint. Lightweight product options are for quick pickers; the POS product grid needs the full product list for price, stock, and active status.
- Notifications: derived on request from current data, with no persistent notification table or read/unread state.
- Store settings: `store_logo` is plain string text and is not URL-validated by the backend.

### Authentication & Session

The MVP has a single user and single store, protected by JWT auth:

- Login page lives outside the `App` shell. Fields: phone and password. Submit to `POST /api/v1/auth/login`.
- Store `access_token` and `refresh_token` securely on the client.
- Attach `Authorization: Bearer <access_token>` to every protected request.
- On 401/expired access token, call `POST /api/v1/auth/refresh` once, replace stored tokens, retry the request; if refresh fails, redirect to login.
- Login error shows a clear message (`nomor telepon atau password salah`) without leaking whether the phone exists.
- Logout calls `POST /api/v1/auth/logout` with the bearer token to revoke the current session, then clears local tokens and redirects to login. Show a confirmation before logging out; if the request fails, still clear local tokens best-effort and redirect (server session will expire naturally).
- After a successful password change via `PUT /api/v1/users/me`, the backend revokes old sessions and returns a new token pair in `response.data.token` (`{ access_token, refresh_token, expires_in, token_type }`). Replace stored tokens immediately with `response.data.token.access_token` and `response.data.token.refresh_token`. `token` is omitted when only profile data changes. If the user cancels or the request fails, keep existing tokens.

### Navigation Behavior

- Use a white navigation surface.
- Highlight the active navigation item with the primary blue color.
- Use Lucide icons.
- Keep navigation labels short.
- Provide hover and focus states.
- Use a dropdown or secondary navigation for less frequently used modules.
- Avoid permanent sidebar navigation on desktop.

### Profile Menu

Display:

- Avatar or initials.
- User name.
- Store name when appropriate.
- Dropdown menu.

Menu items:

- My Profile — edit `name`.
- Store Settings — edit `store_name`, `store_address`, `store_phone`, `store_logo` (URL text; no file upload endpoint exists). The backend stores `store_logo` as a plain string without URL validation, so the frontend may validate format client-side.
- Change Password — dialog with `old_password` and `new_password` (both required together); submit via `PUT /api/v1/users/me`.
- Logout — call `POST /api/v1/auth/logout`, then clear local tokens.

The UI is designed for a single user and a single store. Profile data comes from `GET /api/v1/users/me`; `password_hash` is never displayed.

### Notifications

The header bell uses `GET /api/v1/notifications` and shows the returned list/count. `total` is the number of returned items (up to 10 per type), not an unread count. Notifications are derived on request from current data; there is no notification table, read/unread state, or mark-as-read endpoint.

- Each item provides `type`, `severity`, `title`, `message`, and `reference_id`; `total` is the number of returned items.
- Types: `debt_overdue` (active debt with `due_date` before today WIB, severity `danger`), `low_stock` (active product with `stok <= stok_minimum`, severity `warning`), `payment_pending` (order payment status `pending`, severity `info`).
- Up to 10 items per type; debt notifications are scoped to the logged-in user, low-stock notifications are global, and pending payments are scoped via their order's user.
- `reference_id` is the debt ID, product ID, or payment ID for navigating to the related detail.
- Do not show a read/unread toggle or persist dismissals until a persistent notification backend exists; an empty list shows an empty state.

## 8. Dashboard Design

The dashboard should closely follow the provided POSNova reference.

### Header

Display:

- Dashboard title.
- Date period selector.
- Optional statistics visibility toggle.
- New Order primary action.

### KPI Cards

Display four cards:

1. Total Sales.
2. Total Transactions.
3. Total Products Sold.
4. Net Profit.

Each card should include:

- Icon with subtle accent background.
- Metric title.
- Large metric value.
- Comparison value when available.
- Trend indicator when available.

Dashboard data comes from the dashboard summary API with optional `from` and `to` dates (`YYYY-MM-DD`). If omitted, the period defaults to the current month through today; `from` must not be after `to`. The response provides `period`, `summary` (`total_sales`, `total_transactions`, `total_products_sold`, `net_profit`, `outstanding_debt_total`, `outstanding_debt_count`), `sales_chart` (`date`, `total`), `best_sellers` (`product_id`, `product_name`, `category_name`, `image_url`, `quantity_sold`), and `low_stock_products` (`product_id`, `name`, `stok`, `stok_minimum`, `satuan`).

- Summary and chart count only `paid` orders, bucketed by `COALESCE(paid_at, created_at)` in UTC.
- `net_profit` = total sales after discount minus the `harga_modal` snapshot saved on each order item at order creation, not the product's current cost.
- `sales_chart` only returns dates with sales; fill missing dates on the client if a continuous axis is needed.
- `outstanding_debt_*` is the current active debt balance, not limited by the selected period.
- `low_stock_products` is capped at 10 and uses `aktif = true` and `stok <= stok_minimum`.
- Comparison/trend indicators are not provided by the API; omit them or compute comparisons only from additional summary requests, and label them clearly. Do not show dummy values as live data.

### Dashboard Content

Use a two-column layout on desktop.

Left column:

- Sales Analytics.
- Date period selector — sends `from`/`to` to `GET /api/v1/dashboard/summary`.
- Sales chart — from `sales_chart` (`date`, `total`).
- Summary values — from `summary` (`total_sales`, `total_transactions`, `total_products_sold`, `net_profit`).

Right column:

- Best Selling Products — from `best_sellers` (max 5).
- Product image from `image_url` returned in `best_sellers` when present; fallback to icon/placeholder.
- Product name (`product_name`).
- Category (`category_name`).
- Quantity sold (`quantity_sold`).

### Secondary Sections

Optional:

- Recent Orders — from `GET /api/v1/orders`.
- Low Stock Products — from `low_stock_products` in the dashboard response, or `GET /api/v1/products?low_stock=true`.
- Outstanding Debts — from `summary.outstanding_debt_total` / `outstanding_debt_count`, with detail from `GET /api/v1/debts?status=active`.

Avoid overcrowding the dashboard.

## 9. POS Checkout Design

The POS checkout page should use a dedicated workspace.

Do not force it into the standard dashboard content layout.

### Main Layout

    POS Workspace
    ├── Header
    ├── Product Area
    │   ├── Search
    │   ├── Category Filter
    │   └── Product Grid
    │
    └── Cart Panel
        ├── Cart Items
        ├── Subtotal
        ├── Total
        └── Checkout Action

### Product Cards

Display:

- Product image from `image_url` when present; fallback to icon/placeholder.
- Product name.
- Selling price (`harga_jual`, formatted IDR).
- Available stock (`stok`) with unit (`satuan`).
- Low-stock indicator when `stok <= stok_minimum`; out-of-stock state when `stok = 0`.
- Inactive products (`aktif = false`) visually marked and not selectable.

Interaction:

- Add product to cart (`product_id`, `jumlah`).
- Search products and filter by category using `GET /api/v1/products` (supports `search`, `category_id`, `aktif`, pagination, and returns `harga_jual`, `stok`, `stok_minimum`, `image_url`, `aktif` needed by product cards). `GET /api/v1/products/options` only returns active lightweight options (`id`, `name`, `barcode`, `image_url`, `stok`, `satuan`) with `search`; use it for quick pickers, not the full POS grid.
- Show unavailable/out-of-stock products clearly.
- When validating an order (`POST /orders/:id/validate`), show removed items with `name`, `jumlah`, `stok_tersedia`, and `alasan`.

### Cart Panel

Display:

- Selected products.
- Quantity.
- Unit price (`harga_jual`).
- Subtotal per item.
- Remove item action.
- Overall subtotal.
- Discount.
- Total.

Discount is supported by the order API: optional `discount_type` (`nominal` or `percent`) and `discount_value` (>= 0) on order create/update. Order responses include `discount_type`, `discount_value`, `discount_amount`, and `total` after discount. Validation: percent must be <= 100; nominal must not exceed the item subtotal; the resulting total must be greater than 0 (full discount is rejected). Show subtotal, discount, and final total; send the same values when updating the order, and create the payment against the order's final `total`.

### Checkout Dialog

Display:

- Order summary (items + total from backend).
- Optional customer fields: `customer_name` and `customer_phone` (map to order create/update).
- Payment method: Cash or QRIS (`metode`).
- For cash: payment amount input and calculated change (display only; payment create does not accept an amount).
- For QRIS: `qr_string` / `qr_image_url` and `expires_at` returned by the backend, with refresh/sync/cancel actions.
- Payment status from the API (`pending`, `paid`, `cancelled`, `expired`, `failed`).

Integration rules:

- Checkout creates a real order and payment through the backend API; do not simulate payment success in normal mode.
- Orders can only be updated or paid while `draft`; creating a payment moves the order to `pending_payment`.
- Cash payment completes manually via the complete action; cancel is available only while payment is pending. QRIS completion comes from gateway sync or webhook, not manual complete.
- QRIS creation requires the order total to be a whole number. Cash create does not accept an amount field; the cash amount input and change calculation are display-only.
- Payment actions return both updated `payment` and `order`; use them to refresh the checkout and order views.
- Midtrans webhook updates payment status server-side; UI should re-fetch payment/order after sync or status change.
- If a UI-only demo mode is built, isolate it behind an explicit demo flag and never present simulated results as real payments.

## 10. Management Page Design

All management pages should share consistent patterns.

### Page Header

    Page Title
    Short Description
    Primary Action

### Data Table

Use only capabilities that the backend actually supports; otherwise perform filtering client-side on small datasets or disable the control.

| Page              | Search                                                                            | Filters                                       | Sort                                                                                | Pagination             |
| ----------------- | --------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------- |
| Products          | `search`                                                                          | `category_id`, `aktif`, `low_stock`           | `sort_by` (`name`, `harga_jual`, `stok`, `created_at`) + `sort_dir` (`asc`, `desc`) | `page`, `per_page`     |
| Categories        | Not provided by API (client-side optional)                                        | None                                          | None                                                                                | None (API returns all) |
| Adjustment Stocks | None                                                                              | `product_id`                                  | None                                                                                | `page`, `per_page`     |
| Orders            | `search` (customer name/phone)                                                    | `status` (`draft`, `pending_payment`, `paid`) | None                                                                                | `page`, `per_page`     |
| Debts             | `search`                                                                          | `status` (`active`, `paid`)                   | None                                                                                | `page`, `per_page`     |
| Payments          | None                                                                              | `status`, `metode`, `order_id`                | None                                                                                | `page`, `per_page`     |
| Order Payments    | No list/pagination; `GET /orders/:id/payments` returns all payments for one order | -                                             | -                                                                                   | -                      |

List views use the backend's shared paginated shape (`list`, `total`, `page`, `per_page`, `total_page`); categories and per-order payments return `list` and `total` only. Global Payments contains order payments only and is scoped to the logged-in user; debt payments stay in Debts. See `README.md` and `api-collection/` for exact endpoint contracts.

Use:

- Search/filter/sort controls only where supported (see table).
- Pagination using `page` and `per_page` (max 100).
- Status badges.
- Row actions.

### Forms

Use:

- Clear labels.
- Appropriate placeholders.
- Required field indicators.
- Inline validation.
- Consistent field spacing.
- Clear submit and cancel actions.

Use shadcn/ui components.

Field names, required/optional rules, length limits, enums, and normalization live in backend DTOs, which are the source of truth. Forms must mirror backend validation client-side and show inline errors where the frontend can map them; otherwise display the backend `message` as a toast.

Design-relevant form behavior:

- **Product**: `image_url` is URL text only, with no upload. Empty or omitted `image_url` shows the fallback placeholder. Product update is a full replace of editable fields; omitting or clearing `image_url` clears it. `harga_jual` must be greater than `harga_modal`. Follow backend DTO validation for create and update (create marks required numeric fields as non-zero, while update accepts zero for optional numeric fields).
- **Category**: update edits the selected category and sends its ID in the request body.
- **Order discount**: optional `discount_type` (`nominal`/`percent`) and `discount_value`; percent max 100, nominal cannot exceed subtotal, and final total must be greater than 0. Omit both fields on update to clear the discount. Payment uses the order's final `total`.
- **Debt payment**: cash is recorded as paid immediately; QRIS starts pending and only reduces `remaining_amount` after it becomes paid via sync or webhook. Only pending payments can be cancelled, and a debt allows only one pending payment at a time.
- **Profile/store**: partial update; `store_logo` is plain text and may be validated client-side. Changing password requires `old_password` and `new_password` together and rotates tokens.
- **Backend errors**: error responses contain no per-field error map. Validate client-side for field-level feedback and fall back to a toast for backend errors.

### Debt (Kasbon) Management

Provide a dedicated management page reachable from the Debts navigation:

- **List**: search by customer, status filter `active`/`paid`, pagination; columns include customer name/phone, amount, remaining amount, due date, status, row action to detail.
- **Create Debt dialog/page**: customer name, customer phone, amount, due date, optional reason. Show inline validation errors.
- **Detail page**: debt summary (`amount`, `remaining_amount`, `due_date`, `reason`, `status`), payment history list, and actions to create payment (cash/QRIS), sync a pending QRIS payment, and cancel a pending payment. Cash payments are paid immediately; QRIS payments stay pending and do not reduce `remaining_amount` until paid.
- **Status**: `active` or `paid`; partial payment is represented by `remaining_amount` and should be shown as remaining balance progress, not a separate status enum.
- **Overdue**: highlight `due_date` in the past while `status = active` (display derived, not a backend status).

## 11. Status Badges

Use semantic status colors. Always include a text label; never rely on color alone.

Backend enum mapping:

| Entity                | Status value                            | Label           | Visual     |
| --------------------- | --------------------------------------- | --------------- | ---------- |
| Product               | `aktif = true`                          | Active          | Green      |
| Product               | `aktif = false`                         | Inactive        | Gray       |
| Product               | `stok = 0`                              | Out of Stock    | Red        |
| Product               | `stok <= stok_minimum` (and `stok > 0`) | Low Stock       | Amber      |
| Order                 | `draft`                                 | Draft           | Gray       |
| Order                 | `pending_payment`                       | Pending Payment | Amber      |
| Order                 | `paid`                                  | Paid            | Green      |
| Payment / DebtPayment | `pending`                               | Pending         | Amber      |
| Payment / DebtPayment | `paid`                                  | Paid            | Green      |
| Payment / DebtPayment | `cancelled`                             | Cancelled       | Gray       |
| Payment / DebtPayment | `expired`                               | Expired         | Gray/Amber |
| Payment / DebtPayment | `failed`                                | Failed          | Red        |
| Debt                  | `active`                                | Active          | Amber      |
| Debt                  | `paid`                                  | Paid            | Green      |

Notes:

- "Partially Paid" is not a backend enum for orders or debts. For debts, show `remaining_amount` as a balance/progress indicator; payment statuses remain independent.
- Low stock is derived from `stok <= stok_minimum`; out-of-stock takes visual priority when `stok = 0`.
- Unexpected/unknown status values should fall back to a neutral gray badge with the raw value or a "Unknown" label.

## 12. Responsive Design

Desktop is the primary design target.

### Desktop

- Horizontal top navigation.
- Multi-column dashboard.
- Full data tables.
- Product grid and dedicated cart panel.

### Tablet

- Compact horizontal navigation.
- Responsive dashboard grid.
- Adapted POS product grid.
- Accessible cart panel.

### Mobile

- Mobile navigation sheet or compact navigation.
- Single-column dashboard.
- Touch-friendly controls.
- Responsive product cards.
- Cart accessible through a dedicated panel.
- Tables may use horizontal scrolling or responsive card layouts.

Do not simply shrink desktop layouts. Adjust interaction patterns for smaller screens.

## 13. UI States

Every page should provide appropriate UI states.

### Loading State

Use skeletons or lightweight loading indicators.

### Empty State

Show:

- Relevant icon or illustration.
- Short description.
- Optional primary action.

### Error State

Show:

- Clear error message.
- Retry action where appropriate.

### Success Feedback

Use toast notifications after successful API mutations (create/update/delete/payment actions). Use the backend message or a clear Indonesian success label.

### Disabled State

Provide clear visual feedback when an action is unavailable (e.g., submit while request in flight, payment action not allowed for current status).

## 14. Backend Integration & Error Handling

All frontend pages consume the Go backend from this repository. Base path is `/api/v1`; endpoint paths, request/response schemas, and field validation belong to the backend and are documented in `README.md`, `api-collection/`, and backend DTOs.

### Auth

- Protected endpoints require `Authorization: Bearer <access_token>`.
- Public endpoints: login, refresh, payment gateway webhook, and health check. Do not put auth headers on public/webhook flows unless required by the backend.
- On `UNAUTHORIZED`, try refresh once; if it fails, clear tokens and redirect to login.

### Response Handling

- Success responses contain `data`, `message`, and `success`.
- Error responses contain `message`, `error.code`, and `success: false`. There is no per-field error map; parse known client-side validation locally and use `message` for toast/fallback errors.
- Treat `data` from the backend as authoritative; do not recompute totals, discount amounts, or payment/order statuses beyond display formatting.

### Error Code Behavior

| Code             | HTTP | UI Behavior                                                                 |
| ---------------- | ---- | --------------------------------------------------------------------------- |
| `INVALID_INPUT`  | 400  | Show client-side field errors when known; otherwise toast `message`         |
| `UNAUTHORIZED`   | 401  | Refresh token once, then redirect to login                                  |
| `FORBIDDEN`      | 403  | Toast/empty state: akses ditolak                                            |
| `NOT_FOUND`      | 404  | Show not-found/empty state with back action                                 |
| `ALREADY_EXISTS` | 409  | Inline conflict error where possible (e.g., duplicate barcode/name)         |
| `INTERNAL_ERROR` | 500  | Toast error + retry action where appropriate                                |

### Formatting

- Currency: Rupiah (IDR), e.g. `Rp 25.000`, tabular numbers.
- Dates from API are ISO/`YYYY-MM-DD`; display in Indonesian locale format, keeping tabular alignment where relevant.
- This document defines design system and UI behavior only. If backend capabilities change, update this document only when they affect UI behavior; keep API contracts in backend docs/collection.

## 15. Accessibility

- Use semantic HTML.
- Maintain keyboard navigation.
- Provide accessible labels.
- Maintain sufficient contrast.
- Use visible focus states.
- Support keyboard interactions for dialogs and dropdowns.
- Do not rely on colors alone to communicate information.

## 16. Final Visual Requirements

The final UI should feel like a polished, modern POS management platform.

Prioritize:

- Clean white surfaces.
- Light gray backgrounds.
- Blue primary actions.
- Rounded cards.
- Subtle borders.
- Consistent spacing.
- Readable financial values.
- Clear navigation.
- Efficient POS interactions.

The provided POSNova screenshot remains the primary visual reference once added to the repo; until then, follow the visual direction and layout guidance in this document.
