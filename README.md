# Mise

Recipe costing and menu margins for a small restaurant group. Every plate is costed from a live supplier price book, so a pack-price change re-costs the dishes that use it and lands in a price log.

**Live:** https://mise-menu.vercel.app

## What is in it

| Screen | What it does |
| --- | --- |
| `/` | Group overview: net sales, food cost %, gross margin, price alerts, the dishes carrying the group, the thinnest margins |
| `/dishes` | The recipe book, grouped by outlet, sorted thinnest margin first |
| `/dishes/[id]` | Recipe builder: cost split, per-ingredient lines, add/remove ingredients, set the menu price, target-price hint |
| `/ingredients` | The price book: unit cost, pack price, drift since the first log, usage, monthly spend, inline price edit |
| `/suppliers` | Who supplies what, lead times, monthly spend, biggest movers |
| `/matrix` | Menu-engineering matrix per outlet: stars, plowhorses, puzzles, dogs against margin and units sold |
| `/insights` | Basket cost index over four months, plus the extra monthly spend the drift causes at current usage |

Every write is a server action (`app/actions.ts`): price edits, ingredient add/remove, dish on/off, pack-price edits with a price-log entry.

## Stack

- Next.js 15 App Router, TypeScript, server components, server actions
- MongoDB (Atlas free tier) through the official driver, three collections plus a price log
- Tailwind with a small design system (Bricolage Grotesque + Inter, 2px ink borders, hard shadows)
- Framer Motion is available in the dependency set; the movement in this app is CSS transform on hover and reveal

## Tests

Real Playwright end-to-end tests against a seeded `mise_test` database (the suite reseeds before it runs, so it never touches the demo data):

```
npm run build
npx playwright install chromium
npm run test:e2e
```

- `e2e/overview.spec.ts` — KPIs and outlet rows render from real data; all six screens return 200
- `e2e/dish-recipe.spec.ts` — adding an ingredient re-costs the dish and can be removed again; changing the menu price changes the margin and back
- `e2e/price-book.spec.ts` — a pack-price edit flows into a dish's plate cost and appears in the cost-drift page, then is restored
- `e2e/matrix.spec.ts` — the matrix classifies every dish into one of four boxes

## Component workshop

```
npm run storybook        # dev server on :6006
npm run storybook:build  # static build in storybook-static/
```

Seventeen stories across eight components: `Stat`, `MarginPill`, `PriceChange`, `CostBar`, `DishCard`, `RecipeRow`, `MatrixChart`, `EmptyState`.

## Data

`node scripts/seed.mjs` loads 18 dishes, 26 ingredients, 6 suppliers, 2 outlets and 12 price changes into `MONGODB_DB` (default `mise`). `--db mise_test` seeds the test database.
