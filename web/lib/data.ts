import { getDb } from './db'
import type {
  Classification,
  DishCosted,
  DishDoc,
  IngredientDoc,
  OutletDoc,
  PriceLogDoc,
  SupplierDoc,
} from './types'

export function costOf(dish: DishDoc, byId: Map<string, IngredientDoc>) {
  return dish.components.reduce((sum, c) => {
    const ing = byId.get(c.ingredientId)
    if (!ing || !ing.packSize) return sum
    return sum + (c.qty * ing.packPrice) / ing.packSize
  }, 0)
}

export function costDish(dish: DishDoc, byId: Map<string, IngredientDoc>): DishCosted {
  const cost = costOf(dish, byId)
  const marginValue = dish.price - cost
  return {
    ...dish,
    cost,
    marginValue,
    marginPct: dish.price > 0 ? (marginValue / dish.price) * 100 : 0,
    revenue: dish.price * dish.sold30,
  }
}

export async function loadBase() {
  const db = await getDb()
  const [ingredients, suppliers, outlets, dishes, logs] = await Promise.all([
    db.collection<IngredientDoc>('ingredients').find({}).sort({ name: 1 }).toArray(),
    db.collection<SupplierDoc>('suppliers').find({}).sort({ name: 1 }).toArray(),
    db.collection<OutletDoc>('outlets').find({}).sort({ name: 1 }).toArray(),
    db.collection<DishDoc>('dishes').find({}).sort({ name: 1 }).toArray(),
    db.collection<PriceLogDoc>('priceLog').find({}).sort({ at: 1 }).toArray(),
  ])
  const byId = new Map(ingredients.map((i) => [i._id, i]))
  return { ingredients, suppliers, outlets, dishes, logs, byId }
}

export type Overview = Awaited<ReturnType<typeof getOverview>>

export async function getOverview() {
  const { ingredients, outlets, dishes, logs, byId } = await loadBase()
  const costed = dishes.filter((d) => d.active).map((d) => costDish(d, byId))

  const outletRows = outlets.map((outlet) => {
    const own = costed.filter((d) => d.outletId === outlet._id)
    const revenue = own.reduce((s, d) => s + d.revenue, 0)
    const foodCost = own.reduce((s, d) => s + d.cost * d.sold30, 0)
    const grossProfit = revenue - foodCost
    return {
      outlet,
      dishes: own.length,
      revenue,
      foodCost,
      grossProfit,
      foodCostPct: revenue > 0 ? (foodCost / revenue) * 100 : 0,
      marginPct: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
    }
  })

  const revenue = outletRows.reduce((s, r) => s + r.revenue, 0)
  const foodCost = outletRows.reduce((s, r) => s + r.foodCost, 0)
  const grossProfit = revenue - foodCost

  const firstPrice = new Map<string, number>()
  for (const log of logs) if (!firstPrice.has(log.ingredientId)) firstPrice.set(log.ingredientId, log.from)

  const movers = ingredients
    .map((ing) => {
      const start = firstPrice.get(ing._id) ?? ing.packPrice
      return { ingredient: ing, start, changePct: start > 0 ? ((ing.packPrice - start) / start) * 100 : 0 }
    })
    .sort((a, b) => b.changePct - a.changePct)

  const topProfit = [...costed].sort((a, b) => b.marginValue * b.sold30 - a.marginValue * a.sold30).slice(0, 5)
  const worstMargin = [...costed].sort((a, b) => a.marginPct - b.marginPct).slice(0, 5)

  return {
    kpis: {
      revenue,
      foodCost,
      grossProfit,
      foodCostPct: revenue > 0 ? (foodCost / revenue) * 100 : 0,
      marginPct: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
      dishCount: costed.length,
      ingredients: ingredients.length,
      biggestMover: movers[0] ?? null,
    },
    outletRows,
    movers: movers.filter((m) => m.changePct > 1).slice(0, 4),
    topProfit,
    worstMargin,
  }
}

export async function getDishes() {
  const { dishes, byId, outlets } = await loadBase()
  const outletById = new Map(outlets.map((o) => [o._id, o]))
  return {
    outlets,
    rows: dishes
      .map((d) => costDish(d, byId))
      .map((d) => ({ ...d, outletName: outletById.get(d.outletId)?.name ?? d.outletId }))
      .sort((a, b) => a.marginPct - b.marginPct),
  }
}

export async function getDish(id: string) {
  const db = await getDb()
  const dish = await db.collection<DishDoc>('dishes').findOne({ _id: id })
  if (!dish) return null
  const { byId, ingredients, outlets, dishes } = await loadBase()
  const outlet = outlets.find((o) => o._id === dish.outletId) ?? null
  const components = dish.components.map((c) => {
    const ing = byId.get(c.ingredientId)
    const unitCost = ing && ing.packSize ? ing.packPrice / ing.packSize : 0
    return { ...c, ingredient: ing ?? null, lineCost: unitCost * c.qty, share: 0 }
  })
  const cost = components.reduce((s, c) => s + c.lineCost, 0)
  for (const c of components) c.share = cost > 0 ? (c.lineCost / cost) * 100 : 0
  const priced = costDish(dish, byId)
  const siblings = dishes.filter((d) => d._id !== dish._id && d.outletId === dish.outletId).map((d) => costDish(d, byId))
  const available = ingredients.filter((i) => !dish.components.some((c) => c.ingredientId === i._id))
  return { dish, priced, components, cost, outlet, available, siblings }
}

export async function getIngredients() {
  const { ingredients, suppliers, dishes, byId, logs } = await loadBase()
  const supplierById = new Map(suppliers.map((s) => [s._id, s]))
  const firstPrice = new Map<string, number>()
  for (const log of logs) if (!firstPrice.has(log.ingredientId)) firstPrice.set(log.ingredientId, log.from)
  const usage = new Map<string, { count: number; dishes: string[]; monthlyQty: number }>()
  for (const dish of dishes) {
    for (const c of dish.components) {
      const entry = usage.get(c.ingredientId) ?? { count: 0, dishes: [], monthlyQty: 0 }
      entry.count += 1
      entry.dishes.push(dish.name)
      entry.monthlyQty += c.qty * dish.sold30
      usage.set(c.ingredientId, entry)
    }
  }
  const rows = ingredients.map((ing) => {
    const start = firstPrice.get(ing._id) ?? ing.packPrice
    const use = usage.get(ing._id)
    const unitCost = ing.packSize ? ing.packPrice / ing.packSize : 0
    return {
      ingredient: ing,
      supplier: supplierById.get(ing.supplierId) ?? null,
      unitCost,
      changePct: start > 0 ? ((ing.packPrice - start) / start) * 100 : 0,
      startPrice: start,
      dishCount: use?.count ?? 0,
      dishNames: use?.dishes ?? [],
      monthlySpend: use ? use.monthlyQty * unitCost : 0,
      unused: !use,
    }
  })
  return {
    suppliers,
    rows,
    totalMonthly: rows.reduce((s, r) => s + r.monthlySpend, 0),
    byId,
  }
}

export async function getSuppliers() {
  const { suppliers, ingredients, dishes, logs } = await loadBase()
  const firstPrice = new Map<string, number>()
  for (const log of logs) if (!firstPrice.has(log.ingredientId)) firstPrice.set(log.ingredientId, log.from)
  const usage = new Map<string, number>()
  for (const dish of dishes) for (const c of dish.components) usage.set(c.ingredientId, (usage.get(c.ingredientId) ?? 0) + c.qty * dish.sold30)
  return {
    rows: suppliers.map((supplier) => {
      const own = ingredients.filter((i) => i.supplierId === supplier._id)
      const spend = own.reduce((s, i) => s + (usage.get(i._id) ?? 0) * (i.packSize ? i.packPrice / i.packSize : 0), 0)
      const moves = own
        .map((i) => {
          const start = firstPrice.get(i._id) ?? i.packPrice
          return { name: i.name, changePct: start > 0 ? ((i.packPrice - start) / start) * 100 : 0, price: i.packPrice, unit: i.unit, packSize: i.packSize }
        })
        .sort((a, b) => b.changePct - a.changePct)
      return { supplier, ingredients: own, spend, biggest: moves[0] ?? null, moves }
    }),
  }
}

function median(values: number[]) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export async function getMatrix() {
  const { dishes, byId, outlets } = await loadBase()
  const costed = dishes.filter((d) => d.active).map((d) => costDish(d, byId))
  return {
    outlets: outlets.map((outlet) => {
      const own = costed.filter((d) => d.outletId === outlet._id)
      const marginMid = median(own.map((d) => d.marginPct))
      const soldMid = median(own.map((d) => d.sold30))
      const points = own.map((d) => {
        const highMargin = d.marginPct >= marginMid
        const highSold = d.sold30 >= soldMid
        const classification: Classification = highMargin && highSold ? 'star' : highMargin ? 'puzzle' : highSold ? 'plowhorse' : 'dog'
        return { dish: d, classification }
      })
      const counts = {
        star: points.filter((p) => p.classification === 'star').length,
        plowhorse: points.filter((p) => p.classification === 'plowhorse').length,
        puzzle: points.filter((p) => p.classification === 'puzzle').length,
        dog: points.filter((p) => p.classification === 'dog').length,
      }
      return {
        outlet,
        points,
        counts,
        marginMid,
        soldMid,
        maxSold: Math.max(...own.map((d) => d.sold30), 1),
        maxMargin: Math.max(...own.map((d) => d.marginPct), 1),
      }
    }),
  }
}

export async function getInsights() {
  const { ingredients, dishes, logs } = await loadBase()
  const byIngredient = new Map<string, PriceLogDoc[]>()
  for (const log of logs) {
    const list = byIngredient.get(log.ingredientId) ?? []
    list.push(log)
    byIngredient.set(log.ingredientId, list)
  }
  for (const list of byIngredient.values()) list.sort((a, b) => a.at.localeCompare(b.at))

  const now = new Date()
  const months: { label: string; end: number }[] = []
  for (let i = 3; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 0, 23, 59, 59))
    months.push({
      label: d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
      end: d.getTime(),
    })
  }

  const series = months.map((month) => {
    const ratios: number[] = []
    for (const ing of ingredients) {
      const list = byIngredient.get(ing._id)
      if (!list || !list.length) continue
      const start = list[0].from
      if (!start) continue
      let price = list[0].from
      for (const log of list) if (new Date(log.at).getTime() <= month.end) price = log.to
      if (new Date(list[list.length - 1].at).getTime() <= month.end) price = ing.packPrice
      ratios.push(price / start)
    }
    const index = ratios.length ? (ratios.reduce((s, r) => s + r, 0) / ratios.length) * 100 : 100
    return { label: month.label, index }
  })

  const usage = new Map<string, number>()
  for (const dish of dishes) for (const c of dish.components) usage.set(c.ingredientId, (usage.get(c.ingredientId) ?? 0) + c.qty * dish.sold30)

  const movers = ingredients
    .map((ing) => {
      const list = byIngredient.get(ing._id) ?? []
      const start = list.length ? list[0].from : ing.packPrice
      const unitNow = ing.packSize ? ing.packPrice / ing.packSize : 0
      const unitStart = ing.packSize ? start / ing.packSize : 0
      const qty = usage.get(ing._id) ?? 0
      return {
        ingredient: ing,
        start,
        changePct: start > 0 ? ((ing.packPrice - start) / start) * 100 : 0,
        extraPerMonth: (unitNow - unitStart) * qty,
        monthlyQty: qty,
      }
    })
    .sort((a, b) => b.extraPerMonth - a.extraPerMonth)

  const extraPerMonth = movers.reduce((s, m) => s + Math.max(0, m.extraPerMonth), 0)
  return { series, movers: movers.slice(0, 6), extraPerMonth, logCount: logs.length }
}
