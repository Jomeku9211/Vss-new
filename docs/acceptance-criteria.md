# Acceptance Criteria — Add Stock Upsert, Entries, and Visibility

Scope: When adding stock, treat each exact combination of the following 10 fields as a single product entry and accumulate weight.

Key fields (must all match exactly after normalization):
- Product, Company, Grade, Top color, Coating, Temper, Guardfilm, Thickness, Width, Length

Normalization rules:
- Strings (Product, Company, Grade, Top color, Coating, Temper, Guardfilm): trim whitespace; comparisons are case-insensitive (stored key uses UPPERCASE).
- Thickness: numeric; use 4 decimal places in the uniqueness key.
- Width, Length: numeric as entered (string -> number) and used verbatim in the key string.

Document identity:
- A deterministic productKey is built from the normalized values and stored on each doc. New docs use productKey as the document ID for uniqueness.

Behavior:
- Given an existing stock with productKey K and weight W1,
  - When a user adds stock with the same 10-field combination and weight W2 (> 0),
  - Then the existing stock’s weight becomes W1 + W2,
  - And no new document is created.
- Given no existing stock matches the 10-field combination,
  - When a user adds stock with weight W (> 0),
  - Then a new document is created with weight W and productKey K.

Entries history (auditing):
- Every successful add operation appends an entry document under `stocks/{docId}/entries` with fields:
    - delta (number: the added weight), at (serverTimestamp), by (uid or null), byName (string best-effort), batchNo (string)
- For legacy docs matched by the 10-field query, entries are written under that matched doc as well.
- The UI shows an Entries modal listing entries newest-first, including Batch No and human-readable user name.

Batch number:
- A batch number is generated on each add and stored on the entry as `batchNo`.
- After adding stock, a Batch Info modal pops up showing the newly generated batch number with copy support; user dismisses it.

User display name resolution:
- Entries display `byName` if present, otherwise the app resolves a user name by checking `users/{uid}` fields in order: `name`, `displayName`, `username`, then email prefix.
- Resolved names are memoized per session to limit reads.

Validation:
- All 10 fields are required.
- Numeric fields (Thickness, Width, Length, Weight) must be positive numbers (> 0). Negative or zero values are rejected.

Concurrency and data integrity:
- Updates are performed in a Firestore transaction using increment semantics to avoid lost updates when multiple add operations happen concurrently.
- Legacy documents created before productKey: the system attempts to match by all 10 fields and increment weight; if that query fails due to missing index, the key-based doc is used.

Permissions (aligned with security rules):
- Root collection /stocks write requires roles: superadmin/admin/stockmanager.
- If a root write is denied, the app falls back to /users/{uid}/stocks where the signed-in owner can write. Both locations display in the UI.

Auditing metadata:
- createdBy, createdByEmail recorded on creation.
- createdAt set on creation; updatedAt set when weight is incremented.

Visibility:
- All signed-in users can read stocks and entries via a collection group listener (`collectionGroup('stocks')` and subcollection `entries` as permitted by rules).
- Writes are restricted to authorized roles at root; owners can write to `users/{uid}/stocks`.

UI feedback:
- On match: show a success message like “Weight updated.”
- On new: show “Stock created.”
- On validation error: show a clear inline error explaining the missing/invalid field.

Test acceptance:
- Add stock A (unique combo) with weight 100 → one row exists, weight 100.
- Add stock A again with weight 25 → still one row, weight 125.
- Add stock B (different in any of the 10 fields) weight 50 → two rows total, A:125, B:50.
- Rapidly add A (two submissions of weight 10) → final A weight increases by exactly 20 (no duplicate rows).
 - Open entries for a stock and verify the last entry shows the correct delta, a non-empty batch number, and a human-readable user name.
 - After adding stock, verify Batch Info modal appears with the batch number and can be dismissed.
 - Verify that when signed in as any role with read access, the Stocks page lists all stocks through collectionGroup.
