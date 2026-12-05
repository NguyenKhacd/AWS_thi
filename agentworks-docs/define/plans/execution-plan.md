# Execution Plan (Lean)

One unit of work: **backend**. Frontend is a later unit (Person B).

## Stages to run
| Stage | Level | Reason |
|---|---|---|
| Requirements Analysis | Lean | Fixed by docs/requirements.md |
| Delivery Planning | Lean | Small plan, fixed stack |
| Solution Design | Skip | Stack and structure fixed by steering (structure.md, tech.md) |
| Functional Design | Lean | Data model + API surface only, inside the unit |
| Non-Functional / Infrastructure | Skip | No NFR choices; local app, no infra |
| User Stories / Work Breakdown | Skip | Requirements fixed by the challenge; single unit |
| Implementation | Run | Write the backend code and tests |
| Build and Verify | Run | pytest shipping + stock; wiring of the four npm commands |

## Implementation steps (unit: backend)
1. [ ] Root `package.json` with workspaces + 4 commands, `pyproject.toml` for uv
2. [ ] `backend/app/`: db (SQLAlchemy Core), tables (products, orders, order_lines), seed on first run
3. [ ] Rules module: shipping + stock, single source of truth
4. [ ] Routes: products (list/search/filter/detail + photos), orders (create with validation, list), admin (product add/edit, order list)
5. [ ] `backend/seed.py` + `npm run seed` wiring
6. [ ] pytest: shipping fee, stock behavior (block over-stock, lower on order, restock on cancel)
7. [ ] Commit at each working milestone

## Workflow

```mermaid
flowchart LR
    A[Requirements\nlean] --> B[Delivery Plan\nlean]
    B --> C[Implementation\nbackend unit]
    C --> D[Build & Verify\npytest + commands]
    D --> E[Person B\nfrontend unit]
```
