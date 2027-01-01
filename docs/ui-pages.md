# POS Application — UI Pages Specification

## 1. Objective

This document is the page sitemap and functional specification for the POS frontend. It defines which routes and screens exist, what each screen is for, what components appear inside it, and how users move between screens.

Scope and references:

- `docs/design.md` — visual design system, layout, components, and UI behavior.
- `docs/frontend-architecture.md` — folder structure, data flow, module boundaries, and technical conventions.
- `README.md` and `api-collection/` — backend contract and capabilities.
- This document covers UI scope only. All data in this phase comes from local dummy data shaped like backend data structures.
- Do not implement backend requests, JWT authentication, production business logic, or real payment processing in this phase.

## 2. Application Shell and Navigation

### Shell Structure

    App
    ├── AppHeader
    │   ├── Brand
    │   ├── AppNavigation
    │   ├── NotificationMenu
    │   └── ProfileMenu
    │
    └── MainContent
        ├── PageHeader
        └── PageContent

Login renders outside the App shell.

### Primary Navigation

1. Dashboard — `/dashboard`
2. POS / Kasir — `/orders/new`
3. Orders — `/orders`
4. Payments — `/payments`
5. Inventory — `/inventory`
6. Reports — `/reports` (hidden or disabled until reports backend exists)

### Secondary Navigation

Catalog:

- Products — `/products`
- Categories — `/categories`

Other:

- Debts — `/debts`

### Header Controls

- **NotificationMenu**: bell button with derived notifications popover. No read/unread state, no dismiss action, no dedicated route.
- **ProfileMenu**: avatar/initials, user name, store name, dropdown menu:
  - My Profile — `/profile`
  - Store Settings — `/settings`
  - Change Password — dialog
  - Logout — confirmation dialog and mock logout flow

Profile and Store Settings must not be repeated in navigation.

### Route Sitemap

| Route | Screen Purpose | Feature Folder | Layout | Notes |
| --- | --- | --- | --- | --- |
| `/login` | Mock login | `auth` | Outside shell | Phone + password only |
| `/dashboard` | Dashboard overview | `dashboard` | App shell | Period filter, KPI, chart, best sellers |
| `/orders/new` | POS / Kasir checkout workspace | `orders` | App shell, dedicated POS workspace | Full product grid + cart |
| `/orders` | Order history list | `orders` | App shell | Customer search, status filter |
| `/orders/:id` | Order detail | `orders` | App shell | Items, discount, payments |
| `/payments` | Global order payment list | `payments` | App shell | Order payments only |
| `/payments/:id` | Payment detail and actions | `payments` | App shell | Cash/QRIS action states |
| `/products` | Product management | `products` | App shell | List + create/edit/delete dialogs |
| `/categories` | Category management | `categories` | App shell | List + create/edit/delete dialogs |
| `/inventory` | Stock overview | `inventory` | App shell | Summary + product stock table |
| `/inventory/adjustments` | Stock adjustment form + history | `inventory` | App shell | Single route for form and history |
| `/debts` | Debt list + create debt | `debts` | App shell | Status active/paid |
| `/debts/:id` | Debt detail + payments | `debts` | App shell | Payment dialog and history |
| `/profile` | My Profile | `users` | App shell | Name + phone |
| `/settings` | Store Settings | `users` | App shell | Store logo is URL text |
| `/reports` | Reports placeholder | `reports` | App shell | Hidden/disabled until backend supports reports |
| `*` | Not found | `app/routes` | Context-dependent | Clear not-found state |

Every page spec below follows the same functional format: purpose, components, mock data, interactions, navigation, and UI states.

## 3. Authentication

### 3.1 Login Page

Route: `/login` (outside the App shell)

Purpose: local mock entry point to demonstrate navigation.

Fields and components:

- Store/application mark and welcome heading.
- Phone input.
- Password input with show/hide toggle.
- Login button.
- Inline validation and error message.

Interactions:

- Validate phone and password locally.
- Show/hide password.
- Simulated login navigates to `/dashboard`.
- Invalid credentials show `nomor telepon atau password salah` locally.
- Loading state on submit.

Constraints:

- No Email field, no Remember me checkbox.
- No JWT, token storage, refresh flow, or API request.

### 3.2 Logout Flow

Entry: ProfileMenu → Logout

- Confirmation dialog with cancel and confirm actions.
- Confirm clears the local mock session and redirects to `/login`.
- Does not imply real server session revocation in this phase.

### 3.3 Change Password Dialog

Entry: ProfileMenu → Change Password. This is a dialog, not a route.

Fields:

- Current password (`old_password`).
- New password (`new_password`).
- Confirm new password (local confirmation only; not a backend field).

Interactions:

- Show/hide password toggles.
- `old_password` and `new_password` must be provided together.
- Local validation and simulated success toast.
- Future integration: rotate stored tokens from the backend response; do not implement token handling in this phase.

## 4. Dashboard

### 4.1 Dashboard Overview

Route: `/dashboard`

Purpose: high-level store performance overview.

Header:

- Dashboard title.
- Date period selector (`from`/`to`, default current month through today).
- Optional statistics visibility toggle.
- New Order button → `/orders/new`.

KPI Cards:

- Total Sales.
- Total Transactions.
- Total Products Sold.
- Net Profit.

Sales Analytics:

- Sales chart from `sales_chart` (`date`, `total`).
- Date period selector.
- Summary values from `summary`.
- Do not invent growth/comparison/trend indicators; backend does not provide them. Omit them or label any derived comparison clearly.

Best Selling Products:

- Product thumbnail from `image_url` when present; fallback placeholder.
- Product name (`product_name`).
- Category (`category_name`).
- Quantity sold (`quantity_sold`).

Secondary sections (optional, avoid overcrowding):

- Recent Orders — open order detail.
- Low Stock Products — product name, stock, minimum stock, unit.
- Outstanding Debts — total/count; open `/debts`.

Interactions:

- Change date period.
- Toggle statistics visibility.
- Navigate to new order.
- Open order/payment/product/debt detail where the route exists.

Mock data shape: dashboard summary (`period`, `summary`, `sales_chart`, `best_sellers`, `low_stock_products`). Use backend field names and derived low-stock/out-of-stock logic.

States: loading skeletons, empty chart/empty best-seller state, error/retry, no-data state.

## 5. Orders and POS

### 5.1 POS Checkout Workspace

Route: `/orders/new`

Purpose: primary cashier workspace for building an order and taking payment with dummy data.

Layout: dedicated POS workspace, not the standard dashboard content layout.

Product Section:

- Product search (name/barcode).
- Category filter.
- Product grid.
- Product card: image from `image_url` or fallback, name, `harga_jual`, `stok` with `satuan`, low-stock indicator when `stok <= stok_minimum`, out-of-stock state when `stok = 0`, inactive products marked and not selectable.

Cart Section:

- Selected product list with quantity stepper and remove action.
- Unit price, item subtotal.
- Overall subtotal.
- Discount input: `discount_type` (`nominal`/`percent`) and `discount_value`.
- Discount amount and final total.
- Validation: percent max 100, nominal cannot exceed subtotal, final total > 0; full discount rejected.

Checkout Dialog:

- Order summary (items + final total).
- Optional `customer_name` and `customer_phone`.
- Payment method: Cash or QRIS (`metode`).
- Cash: payment amount input and change calculation are display-only; payment create does not accept amount.
- QRIS: `qr_string` / `qr_image_url`, `expires_at`, sync/cancel actions; QRIS requires whole-number total.
- Payment status: `pending`, `paid`, `cancelled`, `expired`, `failed`.

Interactions and backend-aligned rules:

- Search and filter products locally.
- Add/increase/decrease/remove cart items.
- Calculate displayed totals and discount locally for slicing.
- Orders can only be updated or paid while `draft`; creating payment moves order to `pending_payment`.
- Cash completion is manual; QRIS completion comes from sync/webhook flow. Do not show manual complete for QRIS.
- Payment action feedback updates both payment and order mock state.
- Simulated success resets cart where appropriate.
- No real stock deduction or payment processing.

States: empty cart, unavailable product, checkout loading, pending payment, failure, success toast.

### 5.2 Order History

Route: `/orders`

Purpose: browse and filter orders.

Header: title, description, New Order button → `/orders/new`.

Filters:

- Search by customer name or phone.
- Status: `draft`, `pending_payment`, `paid`.
- Pagination.
- No date range filter and no sort control (not supported by backend).

Table columns:

- Order reference/ID.
- Customer.
- Date.
- Item count.
- Total.
- Status badge.
- Actions: open detail.

Interactions:

- Search, filter, paginate locally.
- Open `/orders/:id`.
- New Order navigates to `/orders/new`.

States: loading, empty list, error/retry.

### 5.3 Order Detail

Route: `/orders/:id`

Purpose: inspect one order, its items, discount, and payment history.

Display:

- Order reference and status.
- Customer name/phone when present.
- Created/updated timestamps; `paid_at` when paid.
- Items: product name, quantity, unit price, subtotal.
- Discount type/value and discount amount.
- Grand total.
- Payment history for the order (no pagination; show all payments).
- Related payment status/actions where applicable.

Actions:

- Back to order list.
- View related payment detail (`/payments/:id`).
- For `draft` orders, allow local edit/navigation to update order flow; for `pending_payment`, show payment status and pending actions.
- Use local mock order selected by route ID.

Do not include a fake transaction concept or unrelated print flow. If print preview is added as a local-only extra, label it clearly and keep it optional.

States: loading, not found, empty items, payment history empty.

## 6. Payments

### 6.1 Payment History

Route: `/payments`

Purpose: global order payment list. Debt payments are not shown here; they live under Debts.

Header: title, description.

Filters (backend-supported):

- Status: `pending`, `paid`, `cancelled`, `expired`, `failed`.
- Method (`metode`): `cash`, `qris`.
- Order ID filter.
- Pagination.
- No search input, no date range filter, no sort control.

Table columns:

- Payment ID/reference.
- Order reference.
- Date.
- Payment method.
- Amount (`jumlah`).
- Status badge.
- Actions: view detail, plus pending actions where relevant.

Interactions:

- Filter and paginate locally.
- Open `/payments/:id`.
- Pending cash can complete/cancel; pending QRIS can sync/cancel.

States: loading, empty, error/retry.

### 6.2 Payment Detail

Route: `/payments/:id`

Purpose: inspect one order payment and simulate allowed payment actions.

Display:

- Payment ID.
- Related order link.
- Method and amount.
- Status and status reason when present.
- Gateway provider/transaction/status when present.
- QRIS fields: `qr_string`, `qr_image_url`, `expires_at`.
- `paid_at`, created/updated timestamps.

Actions:

- Back to payments.
- View related order.
- Pending cash: Complete (manual) and Cancel.
- Pending QRIS: Sync and Cancel; no manual complete.
- Action response updates both payment and order mock state.
- Do not synchronize real gateway status or implement webhooks.

States: loading, not found, action loading, disabled actions based on status, success/error toast.

## 7. Products

### 7.1 Product List

Route: `/products`

Purpose: manage products with local dummy data.

Header: title, description, Add Product button.

Summary cards (derived from mock products):

- Total Products.
- Active Products.
- Low Stock.
- Out of Stock.

Filters (backend-supported semantics):

- Search product name or barcode.
- Category.
- Active status (`aktif`).
- Low-stock filter (`low_stock`).
- Sorting: `name`, `harga_jual`, `stok`, `created_at` with `asc`/`desc`.
- Pagination.

Table columns:

- Product (image thumbnail + name; fallback icon).
- Barcode.
- Category.
- Cost Price (`harga_modal`).
- Selling Price (`harga_jual`).
- Stock (`stok`) and unit (`satuan`).
- Status (active/inactive + low stock/out-of-stock states).
- Actions: edit, delete.

There is no SKU field and no dedicated product detail route.

Interactions:

- Search/filter/sort/paginate locally.
- Open create dialog.
- Open edit dialog with selected mock product.
- Open delete confirmation.
- Simulate soft delete locally; if permanent delete is offered, use a separate destructive confirmation and label it clearly.

### 7.2 Create / Edit Product Dialog

Fields:

- Product Name (`name`).
- Barcode (`barcode`).
- Image URL (`image_url`) — URL text only, no file upload; empty means fallback placeholder.
- Category (`category_id`).
- Cost Price (`harga_modal`).
- Selling Price (`harga_jual`).
- Initial/current Stock (`stok`).
- Minimum Stock (`stok_minimum`).
- Unit (`satuan`).
- Active status (`aktif`).

Rules and interactions:

- `harga_jual` must be greater than `harga_modal`.
- Create follows backend DTO validation (required numeric fields reject zero); update accepts zero for optional numeric fields.
- Edit uses selected mock data and replaces editable fields as a full update; empty `image_url` clears it.
- Local validation, loading feedback, success toast, close dialog.
- Update local mock dataset only.

### 7.3 Delete Product

Confirmation dialog showing product name, warning message, cancel and delete actions. Simulate removal from local mock data only. If both soft delete and permanent delete exist, present them as distinct actions with clear destructive wording.

## 8. Categories

### 8.1 Category List

Route: `/categories`

Purpose: manage product categories.

Header: title, Add Category button.

Backend category has only `id` and `name` (plus timestamps); there is no description field.

Table columns:

- Category Name.
- Product Count (derived from mock products).
- Created Date.
- Actions: edit, delete.

Filters:

- No backend search, sort, or pagination. Optional client-side search is allowed for small mock datasets only.

Interactions:

- Create/edit/delete via dialogs with local state.
- Show empty state when no categories exist.

### 8.2 Create / Edit Category Dialog

Fields:

- Category Name (`name`) only.

Interactions:

- Local validation, duplicate-name conflict message where simulated, success toast.
- Update edits selected category; no description field.

### 8.3 Delete Category

Confirmation dialog with category name, cancel, delete. Simulate deletion locally. Handle categories used by products with a clear warning/empty-state rule in the mock.

## 9. Inventory

### 9.1 Stock Overview

Route: `/inventory`

Purpose: overview of current stock levels derived from mock products.

Summary cards:

- Total Products.
- Total Stock Items.
- Low Stock.
- Out of Stock.

Table columns:

- Product (image + name).
- Barcode.
- Category.
- Current Stock (`stok`).
- Minimum Stock (`stok_minimum`).
- Unit (`satuan`).
- Stock Status (in stock/low stock/out of stock).
- Actions: open adjustment form, view adjustment history.

Filters (derived from product data):

- Search product.
- Category.
- Stock status.

Interactions:

- Search/filter/paginate locally.
- Navigate to `/inventory/adjustments` with selected product preselected.
- Open adjustment history for a product.

### 9.2 Stock Adjustment

Route: `/inventory/adjustments`

Purpose: create stock adjustments and view adjustment history in one route.

Adjustment Form:

- Product (`product_id`).
- Adjustment Type (`jenis`: `masuk`/`keluar`).
- Quantity (`jumlah`).
- Reason (`alasan`).
- Optional display: selected product, current stock, estimated resulting stock.

Interactions:

- Select product, type, quantity, reason.
- Local validation; all fields required, quantity > 0.
- Simulated submit updates local mock display, shows success toast, and resets form.
- Do not implement real stock mutation or production inventory logic.

Adjustment History Table:

- Date.
- Product.
- Adjustment Type.
- Quantity.
- Beginning Stock (`stok_awal`).
- Resulting Stock (`stok_akhir`).
- Reason.
- Reference type/ID when present.

Filters/Pagination:

- Filter by product (`product_id`).
- Pagination.
- No search, type filter, or date range filter (not supported by backend).

States: empty history, loading, error/retry, validation errors.

## 10. Debts / Kasbon

### 10.1 Debt List

Route: `/debts`

Purpose: manage customer debts (kasbon).

Header: title, description, Create Debt button.

Summary cards (derived from mock data):

- Total Outstanding Debt.
- Total Debt Created.
- Total Debt Paid.

Filters:

- Search customer name or phone.
- Status: `active` / `paid`.
- Pagination.
- No date range filter.

Table columns:

- Customer Name.
- Customer Phone.
- Amount (`amount`).
- Remaining Balance (`remaining_amount`).
- Due Date (`due_date`).
- Status (`active`/`paid`).
- Overdue indicator derived from `due_date` and active status.
- Actions: open detail.

Create Debt Dialog:

- Customer Name (`customer_name`).
- Customer Phone (`customer_phone`).
- Amount (`amount` > 0).
- Due Date (`due_date`, `YYYY-MM-DD`).
- Reason (`reason`, optional).
- Local validation, simulated creation, success toast.

Interactions:

- Search/filter/paginate locally.
- Create debt adds to local mock dataset.
- Open `/debts/:id`.

### 10.2 Debt Detail

Route: `/debts/:id`

Purpose: inspect one debt and manage local payment simulation.

Display:

- Customer name and phone.
- Amount, `remaining_amount`, `due_date`, `reason`.
- Status (`active`/`paid`), derived overdue state, `paid_at` when present.
- Payment history list with method, amount, status, dates, and QRIS fields when relevant.

Actions:

- Back to debts.
- Create Payment → payment dialog.
- Pending QRIS payment: Sync.
- Pending payment: Cancel.
- No manual complete for QRIS; cash is recorded as paid immediately when created.

Rules:

- Debt has only `active`/`paid` status; partial payment is shown via remaining balance progress, not a separate status.
- Only pending payments can be cancelled.
- A debt allows only one pending payment at a time.
- QRIS payment starts pending and does not reduce `remaining_amount` until paid via sync/webhook simulation.
- Payment statuses use backend enum: `pending`, `paid`, `cancelled`, `expired`, `failed`.

### 10.3 Debt Payment Dialog

Fields:

- Payment amount (max remaining balance).
- Payment method: Cash or QRIS.

Rules:

- Cash: immediately paid in the mock state and reduces remaining balance.
- QRIS: pending; requires whole-number amount; shows QR/sync/cancel state; does not reduce balance until paid.
- Local validation and simulated feedback only; no real debt settlement or payment gateway.

## 11. Reports

### 11.1 Reports Placeholder

Route: `/reports`

Purpose: reserve navigation entry only; backend has no reports endpoint yet.

Display:

- Clear placeholder/empty state explaining reports are not available yet.

Rules:

- Navigation item is hidden or disabled until backend reports support exists.
- Do not build `/reports/sales`, `/reports/products`, `/reports/inventory`, or `/reports/debts` pages or dummy report analytics in this phase.
- When report APIs exist later, add subroutes and specs here with consistent page template.

## 12. Profile and Store Settings

### 12.1 My Profile

Route: `/profile`

Purpose: view/edit current user profile.

Fields:

- Name (`name`, editable).
- Phone (`phone`, display/read-only login identifier).
- Store name/display info when appropriate.

No Email field exists in the backend profile.

Interactions:

- Edit name, local validation, simulated save, success toast.
- Profile data comes from local mock user shaped like backend user response.

### 12.2 Store Settings

Route: `/settings`

Purpose: edit store identity used across the app header/receipts later.

Fields:

- Store Name (`store_name`).
- Store Address (`store_address`).
- Store Phone (`store_phone`).
- Store Logo (`store_logo`) — URL text input with optional URL preview; no file upload endpoint exists.

Interactions:

- Partial local update simulation.
- Client-side URL format validation is allowed; do not imply backend rejects invalid logo strings.
- Local validation, save loading, success toast.

### 12.3 Change Password

Layout: dialog from ProfileMenu, not `/settings/security`.

See section 3.3. Fields map to `old_password` and `new_password`; confirm password is local-only.

## 13. Header Notifications

Location: `AppHeader` → `NotificationMenu` popover (no route).

Display:

- Bell button showing returned item count.
- List items with `type`, `severity`, `title`, `message`, `reference_id`.
- Types: `debt_overdue` (danger), `low_stock` (warning), `payment_pending` (info).
- Empty state when there are no notifications.

Interactions:

- Open/close popover with local state.
- Clicking debt notification navigates to `/debts/:id`.
- Clicking low-stock notification navigates to `/products` and highlights the related product.
- Clicking payment notification navigates to `/payments/:id`.

Rules:

- No read/unread state, no mark-as-read, no dismiss persistence, no notification table.
- `total` is returned item count, not unread count.
- Use derived mock notifications shaped like backend response; do not invent extra notification types.

## 14. Not Found

Route: `*`

Purpose: handle unknown routes.

- Show clear not-found message and a button back to `/dashboard` (or `/login` outside shell as appropriate).
- Use the App shell for unknown authenticated/mock routes; login page itself remains outside the shell.

## 15. Shared UI Requirements

Reuse shared components from `docs/frontend-architecture.md` and visual rules from `docs/design.md`:

- AppHeader, AppNavigation, AppLayout.
- NotificationMenu, ProfileMenu.
- PageHeader, StatCard, DataTable, SearchInput, DateRangeFilter (only where supported).
- StatusBadge, EmptyState, LoadingState, ErrorState.
- ConfirmDialog, FormDialog, CurrencyDisplay.

All form fields use shadcn/ui components and Inter/tokens from `docs/design.md`.

## 16. Data and Mock Requirements

All data in this phase is local dummy data. Dummy records must follow backend data structures and enums so future integration does not require reshaping UI data.

Core field examples:

- **Product**: `id`, `name`, `barcode`, `image_url`, `harga_modal`, `harga_jual`, `stok`, `stok_minimum`, `satuan`, `aktif`, `category_id`.
- **Category**: `id`, `name`, timestamps.
- **Order**: id/reference, customer name/phone, status `draft`/`pending_payment`/`paid`, `discount_type`, `discount_value`, `discount_amount`, `total`, items, timestamps.
- **Payment**: id, order id, `metode` `cash`/`qris`, `jumlah`, status `pending`/`paid`/`cancelled`/`expired`/`failed`, gateway/QRIS fields when relevant, timestamps.
- **Debt**: id, customer name/phone, `amount`, `remaining_amount`, `due_date`, `reason`, status `active`/`paid`, payments, timestamps.
- **Debt payment**: id, debt id, amount, method, status enum, QRIS/gateway fields, timestamps.
- **Adjustment stock**: id, `product_id`, `jumlah`, `stok_awal`, `stok_akhir`, `jenis` `masuk`/`keluar`, `alasan`, reference metadata, timestamps.
- **Notification**: `type`, `severity`, `title`, `message`, `reference_id`.
- **User/store**: `name`, `phone`, `store_name`, `store_address`, `store_phone`, `store_logo`.

Mock data rules:

- Use realistic Indonesian POS data: `Toko Nusantara`, product names such as Beras Premium, Minyak Goreng, Gula Pasir, Kopi.
- Currency: Indonesian Rupiah (IDR), format `Rp 125.000`; dates display `DD MMM YYYY` or Indonesian locale from ISO/`YYYY-MM-DD`.
- Payment methods: Cash and QRIS only.
- Use consistent IDs across related mock records: `category_id`, `product_id`, `order_id`, `payment_id`, `debt_id`.
- Do not invent fields or enums: no `sku`, no product/category description, no email, no transaction status `Success`, no debt status `Outstanding`/`Partially Paid`.
- Dashboard mock does not invent comparison/trend metrics outside backend data shape.

## 17. Global Interaction Requirements

All interactions must work locally in the dummy prototype:

- Navigation and active-state highlighting.
- Search, filters, sorting where supported, pagination.
- Dialogs, dropdowns, tabs, popovers.
- Form validation and local submissions.
- Toast feedback.
- Product cart: add, quantity change, remove, discount, totals.
- Checkout simulation respecting backend status/action semantics.
- Debt create/payment simulation respecting backend status semantics.
- Notification popover and reference navigation.
- Responsive navigation and layouts.

Do not leave visible buttons or actions without a meaningful UI response. Simulations must not pretend to be production backend operations or real payments.

## 18. Completion Criteria

The UI implementation is complete when:

- Every route in the sitemap exists and unknown routes show the not-found state.
- Navigation matches the primary/secondary/header structure above.
- Every page follows `docs/design.md` and `docs/frontend-architecture.md`.
- All pages use local dummy data shaped like backend structs and enums.
- Local interactions, including POS checkout, debt payment, notifications, and auth mock flows, work.
- Loading, empty, error, disabled, and success states are present where relevant.
- Responsive layouts are implemented.
- No backend requests, JWT handling, production business logic, or real payment processing exists.
- No obsolete concepts remain in pages: no `/transactions`, no SKU, no category description, no email login, no file-upload store logo, no report subpages before backend support.
