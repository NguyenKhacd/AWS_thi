# Requirements (Lean)

## Intent check
- **User request**: Build the "Person A" share of the Take Ownership web shop: the complete backend (FastAPI + SQLite), so Person B can build the frontend against its JSON API.
- **Request type**: New Project (backend slice of a greenfield app).
- **Scope estimate**: Single component (`backend/` plus root `package.json`/`pyproject.toml` scripts).
- **Complexity estimate**: Moderate (business rules for shipping, stock and orders; fixed stack).

## Source of truth
The full functional requirements, rules, sample data and success criteria are fixed by the challenge in `docs/requirements.md`. Nothing there may be changed; this document only scopes this run.

## Scope for this run (Person A, per TEAM-PLAN.md)
1. FastAPI app in `backend/` with SQLAlchemy Core on one SQLite file.
2. Auto-seed from `seed/seed-products.json` on first run; serve photos in `seed/images/`.
3. JSON API: products (list, search by name case-insensitive, filter category/grade, detail), cart-independent order placement (name, phone, email, address required), order creation with stock check and shipping rules, admin product add/edit, admin order list (newest first).
4. Business rules in one place: shipping (30.000 ₫, free from 500.000 ₫ subtotal), stock (no purchase over stock; order lowers stock; cancelled order restocks), grades A/B/C/Parts, battery required except accessories.
5. Root `package.json` (workspaces, four commands) and `pyproject.toml`/`uv.lock` with `uv sync` postinstall.
6. pytest tests for shipping and stock.

## Out of scope for this run
Frontend pages, Vitest, Playwright e2e, extras (sort, cart persistence, order lookup, admin overview).

## Non-functional
- Runs offline except Google Fonts. Data persists across restart. `npm run seed` resets. Backend is the source of truth for prices, shipping and stock.
