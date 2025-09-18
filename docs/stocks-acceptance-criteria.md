# Stocks — Acceptance Criteria

Context
- Stocks should be created via a modal with strict validation and persisted in Firestore.
- Stocks list on /app should be live and reflect Firestore changes (subscribe), including deletes.

Key Requirements
- Data source: Firestore collection `stocks` with fields:
  - product (one of: GPC, GPS, Acce, GC Coil, HR, CR, Color Coil, Profile Sheet, GP Coil, CP Sheet, GC Sheet, HR Sheet, HR Coil, CR Sheet, CR Coil) — required
  - company (one of: NSAIL, JSW, Manoj, AMNS, TATA, ESSAR, SAIL, ASIAN) — required
  - grade (one of PRIME, SECOND, DEFECTIVE, TEST) — required; options depend on product
  - color (one of REG, SP, TL, BLUE, HITE, SECO RED, BRICK RED, YELLOW, DARK GREY, LiGHT GREAY, ENVIR GREEN, ROAL BLUE) — required
  - coating (one of 70, 80, 90, 100, 120, 150, 180) — required
  - temper (one of FULL HARD, SEMI HARD, SOFT, EXTRA SOFT, DD, EDD, 2062, 1079) — required
  - guardFilm (one of WITHOUT, SKYLINE, HINDUSTAN, ASIA, RANGOLI) — required
  - thickness (number, > 0) — required
  - width (number, > 0) — required
  - length (number, > 0) — required
  - weight (number, > 0) — required
  - status: 'active' (default)
  - createdAt: serverTimestamp()

- UI behavior:
  - Add Stock modal enforces required fields; shows errors for invalid or missing values.
  - Product dropdown includes: GPC, GPS, Acce, GC Coil, HR, CR, Color Coil, Profile Sheet, GP Coil, CP Sheet, GC Sheet, HR Sheet, HR Coil, CR Sheet, CR Coil.
  - Grade select is disabled until a Product is chosen; then only valid grades are shown (304, 430, 120, 180, 220).
  - Table shows a row per stock and supports sorting.
  - Delete action removes the Firestore doc.
  - Total Weight updates based on current table rows.
  - Search bar filters across product, company, grade, color, coating, temper, guardFilm, thickness, width, length, and weight.
  - Clicking a row opens the Stock Entries modal (unless clicking the Actions buttons). Action buttons (Edit/Delete) do not trigger the entries modal.
  - Entries modal header shows the product key and size chips (Thickness, Length, Width).
  - Each entry lists delta, timestamp, byName (resolved as below), and batchNo.
  - After adding stock, show a Batch Info modal with the generated batch number; allow Copy and Dismiss.

Entries and user name resolution
- On each add, create `entries` sub-docs with delta, at, by (uid), byName (if available), and batchNo.
- Display `byName` if present; otherwise look up `users/{uid}` (fields: name, displayName, username, email prefix) and cache results.

Visibility
- Stocks and entries are read via collection group so all signed-in users can see stocks based on rules.

Done When
- Adding a stock creates a Firestore document in `stocks` and immediately appears in the table.
- Deleting a stock removes it from Firestore and the row disappears from the table.
- All fields are required and validated; numeric fields must be positive.
- Page shows a Loading state while subscribing.
 - Row click opens Entries; action buttons work independently of row click.
 - Entries list includes batch numbers and human-readable names.
 - Batch Info modal shows after add and can be dismissed.
 - Any signed-in user can view stocks and entries (per rules) via collectionGroup subscription.

E2E (headed)
- Login (mock mode superadmin).
- Add 20 stocks by varying dropdowns and numeric inputs; expect table row count to increase accordingly.
- Delete a subset of newly added stocks; expect row count to decrease.
 - Type a search term (e.g., a product like "Coil" or a color like "Blue") and verify only matching rows remain.
 - Add stock and confirm a Batch Info modal appears with a batch number.
 - Open Entries for a stock and verify the latest entry includes the batch label and human-readable byName.

Files
- src/App.tsx — subscribes to `stocks`, adds via `addDoc`, deletes via `deleteDoc`.
- src/components/AddStockModal.tsx — validation and inputs.
- src/components/StockTable.tsx — table view and delete action.

Notes
- For non-mock environments, ensure Firestore security rules permit these operations for authorized roles (admin/superadmin).
 - No auto-seeding occurs in the Stocks page; all rows come from Firestore.
 - Stocks are created exclusively via the Add Stock modal (including in E2E tests), which writes to Firestore.