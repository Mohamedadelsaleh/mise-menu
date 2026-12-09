'use server'

import { revalidatePath } from 'next/cache'
import { getDb } from '@/lib/db'
import type { DishDoc, IngredientDoc, PriceLogDoc } from '@/lib/types'

function touch(paths: string[]) {
  for (const path of paths) revalidatePath(path)
}

const ALL = ['/', '/dishes', '/ingredients', '/suppliers', '/matrix', '/insights']

export async function updateDishPrice(formData: FormData) {
  const dishId = String(formData.get('dishId') ?? '')
  const price = Number(formData.get('price'))
  if (!dishId || !Number.isFinite(price) || price <= 0) return
  const db = await getDb()
  await db.collection<DishDoc>('dishes').updateOne({ _id: dishId }, { $set: { price: Math.round(price * 100) / 100 } })
  touch([...ALL, `/dishes/${dishId}`])
}

export async function toggleDish(formData: FormData) {
  const dishId = String(formData.get('dishId') ?? '')
  const active = String(formData.get('active') ?? '') === 'true'
  if (!dishId) return
  const db = await getDb()
  await db.collection<DishDoc>('dishes').updateOne({ _id: dishId }, { $set: { active } })
  touch([...ALL, `/dishes/${dishId}`])
}

export async function addComponent(formData: FormData) {
  const dishId = String(formData.get('dishId') ?? '')
  const ingredientId = String(formData.get('ingredientId') ?? '')
  const qty = Number(formData.get('qty'))
  if (!dishId || !ingredientId || !Number.isFinite(qty) || qty <= 0) return
  const db = await getDb()
  await db
    .collection<DishDoc>('dishes')
    .updateOne({ _id: dishId }, { $push: { components: { ingredientId, qty: Math.round(qty * 1000) / 1000 } } })
  touch([...ALL, `/dishes/${dishId}`])
}

export async function removeComponent(formData: FormData) {
  const dishId = String(formData.get('dishId') ?? '')
  const ingredientId = String(formData.get('ingredientId') ?? '')
  if (!dishId || !ingredientId) return
  const db = await getDb()
  await db
    .collection<DishDoc>('dishes')
    .updateOne({ _id: dishId }, { $pull: { components: { ingredientId } } })
  touch([...ALL, `/dishes/${dishId}`])
}

export async function updatePackPrice(formData: FormData) {
  const ingredientId = String(formData.get('ingredientId') ?? '')
  const packPrice = Number(formData.get('packPrice'))
  if (!ingredientId || !Number.isFinite(packPrice) || packPrice <= 0) return
  const db = await getDb()
  const ingredient = await db.collection<IngredientDoc>('ingredients').findOne({ _id: ingredientId })
  if (!ingredient) return
  const next = Math.round(packPrice * 100) / 100
  if (next === ingredient.packPrice) return
  const at = new Date().toISOString()
  await Promise.all([
    db
      .collection<IngredientDoc>('ingredients')
      .updateOne({ _id: ingredientId }, { $set: { packPrice: next, updatedAt: at } }),
    db
      .collection<PriceLogDoc>('priceLog')
      .insertOne({ _id: `log-${ingredientId}-${Date.now()}`, ingredientId, at, from: ingredient.packPrice, to: next }),
  ])
  touch(ALL)
}
