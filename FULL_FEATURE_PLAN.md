# SB Vision E-Commerce — Full Feature Plan

A phased roadmap to make the platform fully featured with all admin, user, and payment capabilities.

---

## Current State Summary

### ✅ Already Implemented
- **Auth**: Register, login, password reset, email verification
- **Products**: CRUD, variants, images, feedback
- **Orders**: Create, list, cancel, track; eSewa + COD
- **Cart & Wishlist**: Full CRUD
- **Checkout**: Validation, shipping, coupons, create order
- **eSewa**: Initiate, verify, success/failure callbacks
- **Admin**: Products, orders, categories, blogs, coupons, inventory, contacts, feedback, comments, CMS, testimonials, users
- **CMS**: Banners, promotions, content blocks, settings
- **User**: Profile, addresses, orders, wishlist
- **Newsletter**: Subscribe, unsubscribe, verify
- **Notifications**: List, read, read-all, delete, unread count

### ⚠️ Partially Implemented / Needs Enhancement
- **Product variants**: Admin APIs exist; customer-facing variant selection on PDP needs polish
- **Order returns**: Schema + admin APIs exist; customer return request flow incomplete
- **Recently viewed**: Schema exists; API + frontend tracking missing
- **User admin**: Basic UI; lacks search, filters, bulk actions, modern UI
- **Category admin**: Basic UI; lacks image upload, tree view, advanced filters

### ❌ Not Implemented
- Product Q&A, Compare, Price/Stock alerts
- Gift cards, Store credit
- Shipping zones, Tax management
- Store settings API, Email templates
- Activity logs, 2FA, Bulk operations
- SEO/sitemap, Health check

---

## Phase 1: Critical (Weeks 1–2)

### 1.1 eSewa Payment — Production Ready

| Task | Description | Deliverables |
|------|-------------|--------------|
| **1.1.1** | Production eSewa config | Add `ESEWA_SECRET_KEY` to env; support sandbox vs production via env |
| **1.1.2** | Fix eSewa callback URLs | Ensure success/failure URLs use `NEXTAUTH_URL`; handle both GET and POST |
| **1.1.3** | Payment verification retry | Retry failed verification; add idempotency for duplicate callbacks |
| **1.1.4** | Order status sync | On payment success: set `paymentStatus=paid`, `status=processing`; emit notification |
| **1.1.5** | Remove test files | Delete `public/test-esewa*.html` or move to `/admin/docs` |

### 1.2 Order Returns — Customer Flow

| Task | Description | Deliverables |
|------|-------------|--------------|
| **1.2.1** | Customer return API | `POST /api/v1/orders/[id]/return` — create return with items, reasons |
| **1.2.2** | Return list API | `GET /api/v1/user/returns` — list user's returns |
| **1.2.3** | Return detail API | `GET /api/v1/orders/[id]/return` — get return status |
| **1.2.4** | My Account — Returns tab | UI to request return, view status, upload images |
| **1.2.5** | Admin returns UI | Ensure approve/reject flow works; add filters, search |

### 1.3 Recently Viewed Products

| Task | Description | Deliverables |
|------|-------------|--------------|
| **1.3.1** | Track API | `POST /api/v1/user/recently-viewed` (fix typo: `recently` → `recently` or add alias) |
| **1.3.2** | List API | `GET /api/v1/user/recently-viewed` |
| **1.3.3** | Clear API | `DELETE /api/v1/user/recently-viewed/clear` |
| **1.3.4** | Frontend tracking | Call track on PDP view; support guest via sessionId |
| **1.3.5** | Recently Viewed widget | Show on home, PDP, cart |

---

## Phase 2: Admin Enhancements (Weeks 3–4)

### 2.1 User Admin — Full Feature Parity

| Task | Description | Deliverables |
|------|-------------|--------------|
| **2.1.1** | shadcn/ui refactor | Replace old table with Card, Table, Badge, Select |
| **2.1.2** | Search & filters | Search by email/name/phone; filter by role, verified, date range |
| **2.1.3** | Pagination & sorting | Sort by name, email, role, created; paginate |
| **2.1.4** | Bulk actions | Bulk role update, bulk delete, bulk verify |
| **2.1.5** | User detail page | Orders list, addresses, wishlist, activity history |
| **2.1.6** | Actions | Edit, delete, suspend, resend verification, reset password |

### 2.2 Category Admin — Full Feature Parity

| Task | Description | Deliverables |
|------|-------------|--------------|
| **2.2.1** | shadcn/ui refactor | Match products page |
| **2.2.2** | Image upload | Parent category, description, display order |
| **2.2.3** | Search, filters, pagination | Same as products |
| **2.2.4** | Tree view | Hierarchical display; drag-drop reorder |
| **2.2.5** | Bulk actions | Delete, activate/deactivate |

### 2.3 Product Reviews Enhancement

| Task | Description | Deliverables |
|------|-------------|--------------|
| **2.3.1** | Edit own review | `PUT /api/v1/products/[id]/feedback/[feedbackId]` |
| **2.3.2** | Delete own review | `DELETE /api/v1/products/[id]/feedback/[feedbackId]` |
| **2.3.3** | Mark helpful | `POST /api/v1/products/[id]/feedback/[feedbackId]/helpful` |
| **2.3.4** | Review stats | `GET /api/v1/products/[id]/reviews/stats` (avg, count, distribution) |
| **2.3.5** | PDP UI | Show stats, edit/delete for own review, helpful button |

---

## Phase 3: User Features (Weeks 5–6)

### 3.1 Product Compare

| Task | Description | Deliverables |
|------|-------------|--------------|
| **3.1.1** | Schema | `CompareItem` or use session/localStorage |
| **3.1.2** | APIs | Add, list, remove, clear (or client-only for MVP) |
| **3.1.3** | Compare UI | Add to compare button on PDP; compare page with table |

### 3.2 Product Q&A

| Task | Description | Deliverables |
|------|-------------|--------------|
| **3.2.1** | Schema | `ProductQuestion`, `ProductAnswer` |
| **3.2.2** | APIs | List questions, ask, answer (admin), mark helpful |
| **3.2.3** | PDP Q&A section | Display Q&A; form to ask |

### 3.3 My Account — Complete

| Task | Description | Deliverables |
|------|-------------|--------------|
| **3.3.1** | Dashboard tab | Overview: recent orders, wishlist count, addresses |
| **3.3.2** | Orders tab | List with filters, reorder, invoice download |
| **3.3.3** | Addresses tab | Add, edit, delete, set default |
| **3.3.4** | Profile tab | Edit name, phone, change password |
| **3.3.5** | Notifications tab | List, mark read, delete |
| **3.3.6** | Returns tab | Request return, view status |

### 3.4 Price/Stock Alerts (Optional)

| Task | Description | Deliverables |
|------|-------------|--------------|
| **3.4.1** | Schema | `PriceAlert` or `StockAlert` |
| **3.4.2** | APIs | Create, list, delete |
| **3.4.3** | UI | "Notify me" on PDP for out-of-stock |

---

## Phase 4: Store Operations (Weeks 7–8)

### 4.1 Store Settings

| Task | Description | Deliverables |
|------|-------------|--------------|
| **4.1.1** | Public settings API | `GET /api/v1/settings` — site name, contact, social links |
| **4.1.2** | Admin settings API | `GET/PUT /api/v1/admin/settings` |
| **4.1.3** | Admin settings page | UI to edit: company, contact, social, payment methods |
| **4.1.4** | Payment methods config | Enable/disable eSewa, COD |

### 4.2 Shipping Zones & Methods

| Task | Description | Deliverables |
|------|-------------|--------------|
| **4.2.1** | Schema | `ShippingZone`, `ShippingMethod` |
| **4.2.2** | APIs | List zones/methods; admin CRUD |
| **4.2.3** | Checkout integration | Use zones for shipping cost calculation |

### 4.3 Tax Management

| Task | Description | Deliverables |
|------|-------------|--------------|
| **4.3.1** | Schema | `TaxRate` (region, rate, type) |
| **4.3.2** | APIs | Calculate tax; admin CRUD |
| **4.3.3** | Checkout | Show tax on summary |

### 4.4 Email Templates

| Task | Description | Deliverables |
|------|-------------|--------------|
| **4.4.1** | Schema | `EmailTemplate` or use SiteSetting |
| **4.4.2** | Admin UI | Edit template content; send test |
| **4.4.3** | Templates | Order confirmation, shipping, return, welcome |

---

## Phase 5: Advanced & Polish (Weeks 9–10)

### 5.1 Blog Admin Enhancements

| Task | Description | Deliverables |
|------|-------------|--------------|
| **5.1.1** | Advanced filters | Date range, author, views |
| **5.1.2** | Inline edit | Status, title |
| **5.1.3** | Scheduled publish | Date/time picker |
| **5.1.4** | Reading time | Auto-calculate on save |
| **5.1.5** | Featured flag | Toggle in list |

### 5.2 Bulk Operations

| Task | Description | Deliverables |
|------|-------------|--------------|
| **5.2.1** | Products bulk | Update status, delete |
| **5.2.2** | Orders bulk | Export CSV |
| **5.2.3** | Users bulk | Role update, delete |

### 5.3 Activity Logs & Audit

| Task | Description | Deliverables |
|------|-------------|--------------|
| **5.3.1** | Schema | `ActivityLog` (user, action, entity, changes) |
| **5.3.2** | Logging | Log key admin actions |
| **5.3.3** | Admin UI | View logs, filter by user/action |

### 5.4 SEO & Sitemap

| Task | Description | Deliverables |
|------|-------------|--------------|
| **5.4.1** | Dynamic sitemap | `app/sitemap.ts` — products, categories, blogs |
| **5.4.2** | robots.txt | `app/robots.ts` |
| **5.4.3** | Meta tags | Ensure all pages have meta |

### 5.5 Health & Monitoring

| Task | Description | Deliverables |
|------|-------------|--------------|
| **5.5.1** | Health check | `GET /api/health` — DB, cache |
| **5.5.2** | Admin system status | Basic metrics |

---

## Phase 6: Optional / Future

### 6.1 Gift Cards & Store Credit

- Schema: `GiftCard`, `StoreCredit`
- APIs: Check balance, apply, admin create
- Checkout: Apply gift card option

### 6.2 Two-Factor Authentication

- Schema: `User.twoFactorSecret`, `User.twoFactorEnabled`
- APIs: Enable, disable, verify, backup codes
- Login flow: 2FA step

### 6.3 Multi-Currency

- Schema: `Currency`, `ExchangeRate`
- APIs: List currencies, rates

### 6.4 API Keys & Webhooks

- Admin: Create API keys
- Webhooks: Order created, payment success, etc.

---

## Implementation Checklist

| Phase | Focus | Estimated Time |
|-------|-------|----------------|
| **Phase 1** | eSewa, Returns, Recently Viewed | 2 weeks |
| **Phase 2** | User Admin, Category Admin, Reviews | 2 weeks |
| **Phase 3** | Compare, Q&A, My Account, Alerts | 2 weeks |
| **Phase 4** | Settings, Shipping, Tax, Email | 2 weeks |
| **Phase 5** | Blog, Bulk, Logs, SEO, Health | 2 weeks |
| **Phase 6** | Gift cards, 2FA, etc. | As needed |

---

## Environment Variables Required

```env
# Database
DATABASE_URL=

# NextAuth
NEXTAUTH_URL=
NEXTAUTH_SECRET=

# eSewa (Production)
NEXT_PUBLIC_ESEWA_MERCHANT_CODE=
ESEWA_SECRET_KEY=
NEXT_PUBLIC_ESEWA_PAYMENT_URL=https://esewa.com.np/epay/main

# eSewa (Testing)
# NEXT_PUBLIC_ESEWA_MERCHANT_CODE=EPAYTEST
# NEXT_PUBLIC_ESEWA_PAYMENT_URL=https://uat.esewa.com.np/epay/main

# Email (for transactional emails)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

# App
NEXT_PUBLIC_APP_URL=
```

---

## Quick Start — What to Tackle First

1. **Week 1**: Phase 1.1 (eSewa production) + 1.2 (Order returns customer flow)
2. **Week 2**: Phase 1.3 (Recently viewed) + Phase 2.1 (User admin UI)
3. **Week 3**: Phase 2.2 (Category admin) + 2.3 (Reviews)
4. **Week 4**: Phase 3 (Compare, Q&A, My Account)

Use this plan as a living document: update status as you complete each task.
