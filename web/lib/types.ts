export type Unit = 'kg' | 'l' | 'pc'

export type IngredientDoc = {
  _id: string
  name: string
  unit: Unit
  packSize: number
  packPrice: number
  supplierId: string
  updatedAt: string
}

export type SupplierDoc = {
  _id: string
  name: string
  contact: string
  leadDays: number
}

export type Component = { ingredientId: string; qty: number }

export type DishDoc = {
  _id: string
  name: string
  outletId: string
  category: 'starters' | 'mains' | 'desserts' | 'drinks'
  station: 'grill' | 'cold' | 'pastry' | 'bar'
  price: number
  sold30: number
  active: boolean
  note: string
  components: Component[]
}

export type OutletDoc = {
  _id: string
  name: string
  city: string
  seats: number
}

export type PriceLogDoc = {
  _id: string
  ingredientId: string
  at: string
  from: number
  to: number
}

export type DishCosted = DishDoc & {
  cost: number
  marginPct: number
  marginValue: number
  revenue: number
}

export type Classification = 'star' | 'plowhorse' | 'puzzle' | 'dog'
