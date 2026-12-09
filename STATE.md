# STATE — MD-08-FIRESTORE-ADMIN (Admin dashboard)

> Living snapshot of every workflow in this package. Read this before changing code; update it after.
> Status values: `done` · `partial` · `broken` · `blocked` · `not started`.

- **Last updated:** 2026-12-08
- **Role in system:** Admin/staff dashboard for "Tiệm Thịt Heo Nhà". Talks only to `MD-08-FIRESTORE-SERVER`
  (see its `STATE.md` for endpoints). Prints the paper QR used by `MD-08-FIRESTORE-STORE`.
- **Stack:** React 18 (Create React App), Ant Design 5, axios, recharts, socket.io-client, Capacitor 8 (Android/iOS).
- **Entry points:** `src/index.js` → `src/App.js` (all routes) → `src/layouts/AdminLayout.js` + `src/components/Sidebar.js`.

## Repo state

- Git branch `main`, last commit `1f347a7` "Fix Vercel admin build and add SPA rewrites."
- Uncommitted: sidebar/layout redesign (`AdminLayout.js`, new `AdminLayout.css`, `src/styles/responsive.css`),
  `GuestQR.js`, `config.js`, `AdminAuthContext.js`, `OrderDetail.js`, Capacitor deps.
  Untracked: `capacitor.config.json`, `android/`, `ios/`. Staged: deletion of old build files in `public/static/`.
- 2026-11-05 (uncommitted): all dashboard routes guarded in `src/App.js`; `Brands.js`/`Sizes.js` removed with `git rm`;
  `npm audit fix` applied. `npm run build` passes.
- `npm audit --omit=dev`: 13 high / 8 moderate / 16 low remain, **all inside `react-scripts` (CRA build tooling)**,
  not in the shipped bundle. Only real fix: migrate to Vite (CRA is unmaintained). No real tests.

## Run / env

```bash
npm start              # http://localhost:3000
npm run build          # CI=false react-scripts build → build/
npm run app:android    # build + cap sync + open Android Studio
npm run app:ios
```

Env (`src/config.js`): `REACT_APP_API_URL` (default `https://md08-firestore-api.fly.dev`),
`REACT_APP_STORE_URL` (default `http://localhost:5173`, used for the QR). No `.env` file present.

## Workflows

### 1. Deploy (web) — `done`
- Vercel: `https://md-08-firestore-admin.vercel.app` (redeployed 2026-12-08).
- Env: `REACT_APP_API_URL=https://md08-firestore-api.fly.dev`,
  `REACT_APP_STORE_URL=https://md-08-firestore-store.vercel.app` (local `.env` / `.env.local` + Vercel).

### 2. Mobile app (Capacitor) — `partial`
- `capacitor.config.json` appId `vn.firestore.admin`, webDir `build`. Native projects generated but not committed.
- Server CORS already allows `https://localhost` and `capacitor://localhost`.

### 3. Auth & roles — `done`
- Pages: `Login.js`, `Register.js` (staff sign-up → pending), `ForgotPassword.js`, `ChangePassword.js`.
- State: `src/contexts/AdminAuthContext.js` (`adminToken`, `adminInfo` in localStorage; sets axios default header).
- Permissions: `hasPermission()` — staff denied `manage_taxonomy`, `manage_staff`, `view_statistics`.
- Routes: `dashboardRoutes` table in `src/App.js`; every entry is wrapped in `PrivateRoute`.
  Taxonomy pages need `manage_taxonomy`, statistics `view_statistics`, staff `manage_staff` (matches `Sidebar.js`).
- Token lives in localStorage (XSS would expose it); server also enforces roles on every admin endpoint.

### 4. Product management — `done`
- `Products.js` (list, search, featured toggle, restock, soft delete), `ProductAdd.js`, `ProductEdit.js`, `ProductDetail.js`.
- Variations are weight packages; labels in `src/config/storeLabels.js` ("Nguồn heo", "Khối lượng", price per kg).

### 5. Taxonomy — `done`
- `Categories.js`, `Origins.js`, `Packages.js`, `Descriptions.js`.
- `Brands.js`/`Sizes.js` removed 2026-11-05 (`StyleWeb/Brand.css` kept; `Origins.js` uses it).

### 6. Orders — `done`
- `Orders.js` (list via `/api/orders/admin/orders`), `OrderDetail.js` (status update `pending → confirmed → delivered`).

### 7. Customers — `done`
- `CustomerList.js` / `CustomerDetail.js`: list, detail, lock/unlock (`/api/admin/users/:id/status`).

### 8. Staff management — `done`
- `StaffList.js` / `StaffDetail.js`: approve/disable/delete staff (admin only, `manage_staff`).

### 9. Statistics — `done`
- `ProductStatistics.js` (low/out-of-stock modals), `OrderStatistics.js`, `InventoryStatistics.js`, `Dashboard.js`.

### 10. Reviews — `done`
- `Reviews.js`: list all comments, admin delete.

### 11. Support chat — `partial`
- `AdminChatDashboard.js`: Socket.io + `/api/chat-support/admin/*`; falls back to legacy `/api/chat/admin/*` on 404.
- Next: drop the legacy fallback once the server consolidates chat.

### 12. Guest QR — `done`
- `GuestQR.js` prints/downloads a QR for `{storeUrl}/qr-login`.
- Store URL is editable in the page (saved in `localStorage` key `adminPaperStoreUrl`), with presets:
  Wi‑Fi LAN (`http://<lan-ip>:5173`) and Vercel (`https://md-08-firestore-store.vercel.app`).
- Local defaults via `.env.local`: `REACT_APP_STORE_URL=http://192.168.1.3:5173`,
  `REACT_APP_API_URL=http://192.168.1.3:5001` (update IP if this Mac’s Wi‑Fi address changes).
- Phone camera can open the QR only when the URL is not localhost; Store must call an API the phone can reach.

## Open issues (priority order)
1. Migrate CRA → Vite to clear the remaining `react-scripts` audit findings.
2. Commit the layout redesign + Capacitor setup + security pass (decide whether `android/` and `ios/` are tracked).
3. Rebuild Admin APK if the installed app still points at ngrok/LAN.

## Change log
- 2026-11-04 — State file created from code audit.
- 2026-11-05 — Security pass: all routes guarded with permissions, dead pages removed, `npm audit fix` (77 → 37, rest is CRA).
- 2026-11-21 — Guest QR: editable phone-reachable Store URL + LAN/Vercel presets; `.env.local` for Wi‑Fi testing.
- 2026-12-08 — Pointed at permanent Fly API; redeployed to Vercel; paper QR Store URL = Vercel store.
