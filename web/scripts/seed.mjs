import { MongoClient } from 'mongodb'
import { readFileSync, existsSync } from 'node:fs'

function envFromFile() {
  if (!existsSync('.env.local')) return {}
  const out = {}
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m) out[m[1]] = m[2].trim()
  }
  return out
}

const args = process.argv.slice(2)
const dbArg = args.includes('--db') ? args[args.indexOf('--db') + 1] : null
const fileEnv = envFromFile()
const uri = process.env.MONGODB_URI || fileEnv.MONGODB_URI
const dbName = dbArg || process.env.MONGODB_DB || fileEnv.MONGODB_DB || 'mise'

if (!uri) {
  console.error('MONGODB_URI missing')
  process.exit(1)
}

const outlets = [
  { _id: 'out-zamalek', name: 'Mise Zamalek', city: 'Cairo', seats: 74 },
  { _id: 'out-maadi', name: 'Mise Maadi', city: 'Cairo', seats: 58 },
]

const suppliers = [
  { _id: 'sup-meat', name: 'Cairo Meat Co', contact: 'orders@cairo-meat.example', leadDays: 2 },
  { _id: 'sup-fish', name: 'Delta Fisheries', contact: 'sales@delta-fish.example', leadDays: 1 },
  { _id: 'sup-dairy', name: 'Nile Dairy & Flour', contact: 'trade@niledairy.example', leadDays: 2 },
  { _id: 'sup-produce', name: 'Souq Produce', contact: 'desk@souqproduce.example', leadDays: 1 },
  { _id: 'sup-oils', name: 'Levant Oils & Grains', contact: 'hello@levantoils.example', leadDays: 4 },
  { _id: 'sup-cocoa', name: 'Cocoa & Bean', contact: 'wholesale@cocoabean.example', leadDays: 3 },
]

const ingredients = [
  ['ing-beef', 'Beef chuck', 'kg', 5, 1450, 'sup-meat'],
  ['ing-chicken', 'Chicken thigh', 'kg', 10, 420, 'sup-meat'],
  ['ing-lamb', 'Lamb shoulder', 'kg', 5, 1750, 'sup-meat'],
  ['ing-bass', 'Sea bass', 'kg', 5, 980, 'sup-fish'],
  ['ing-shrimp', 'Shrimp', 'kg', 3, 1260, 'sup-fish'],
  ['ing-flour', 'Flour', 'kg', 25, 320, 'sup-dairy'],
  ['ing-butter', 'Butter', 'kg', 5, 640, 'sup-dairy'],
  ['ing-cream', 'Cream', 'l', 5, 480, 'sup-dairy'],
  ['ing-milk', 'Milk', 'l', 12, 300, 'sup-dairy'],
  ['ing-eggs', 'Eggs', 'pc', 180, 900, 'sup-dairy'],
  ['ing-bread-flour', 'Sourdough flour', 'kg', 10, 430, 'sup-dairy'],
  ['ing-tomato', 'Tomato', 'kg', 10, 240, 'sup-produce'],
  ['ing-onion', 'Onion', 'kg', 10, 130, 'sup-produce'],
  ['ing-potato', 'Potato', 'kg', 15, 210, 'sup-produce'],
  ['ing-aubergine', 'Aubergine', 'kg', 8, 190, 'sup-produce'],
  ['ing-rocket', 'Rocket', 'kg', 2, 260, 'sup-produce'],
  ['ing-lemon', 'Lemon', 'kg', 5, 180, 'sup-produce'],
  ['ing-tahini', 'Tahini', 'kg', 3, 520, 'sup-produce'],
  ['ing-chickpeas', 'Chickpeas', 'kg', 5, 310, 'sup-produce'],
  ['ing-olive-oil', 'Olive oil', 'l', 5, 1250, 'sup-oils'],
  ['ing-sunflower', 'Sunflower oil', 'l', 10, 520, 'sup-oils'],
  ['ing-rice', 'Rice', 'kg', 10, 380, 'sup-oils'],
  ['ing-spices', 'House spice mix', 'kg', 2, 700, 'sup-oils'],
  ['ing-chocolate', 'Chocolate 70%', 'kg', 3, 1180, 'sup-cocoa'],
  ['ing-sugar', 'Sugar', 'kg', 10, 220, 'sup-cocoa'],
  ['ing-coffee', 'Coffee beans', 'kg', 5, 1450, 'sup-cocoa'],
].map(([id, name, unit, packSize, packPrice, supplierId]) => ({
  _id: id,
  name,
  unit,
  packSize,
  packPrice,
  supplierId,
  updatedAt: new Date().toISOString(),
}))

const dishes = [
  {
    _id: 'dish-fatteh',
    name: 'Smoked aubergine fatteh',
    outletId: 'out-zamalek',
    category: 'starters',
    station: 'cold',
    price: 145,
    sold30: 420,
    active: true,
    note: 'Charred on the grill, tahini whipped to order.',
    components: [
      { ingredientId: 'ing-aubergine', qty: 0.22 },
      { ingredientId: 'ing-tahini', qty: 0.05 },
      { ingredientId: 'ing-chickpeas', qty: 0.08 },
      { ingredientId: 'ing-olive-oil', qty: 0.02 },
      { ingredientId: 'ing-lemon', qty: 0.03 },
    ],
  },
  {
    _id: 'dish-rocket',
    name: 'Rocket & lemon salad',
    outletId: 'out-zamalek',
    category: 'starters',
    station: 'cold',
    price: 95,
    sold30: 380,
    active: true,
    note: 'Dressed to order, no holding.',
    components: [
      { ingredientId: 'ing-rocket', qty: 0.09 },
      { ingredientId: 'ing-lemon', qty: 0.05 },
      { ingredientId: 'ing-olive-oil', qty: 0.025 },
    ],
  },
  {
    _id: 'dish-bass-grill',
    name: 'Grilled sea bass',
    outletId: 'out-zamalek',
    category: 'mains',
    station: 'grill',
    price: 420,
    sold30: 210,
    active: true,
    note: 'Whole fish, 350 g portion, butter finish.',
    components: [
      { ingredientId: 'ing-bass', qty: 0.35 },
      { ingredientId: 'ing-lemon', qty: 0.04 },
      { ingredientId: 'ing-olive-oil', qty: 0.03 },
      { ingredientId: 'ing-potato', qty: 0.18 },
    ],
  },
  {
    _id: 'dish-shawarma',
    name: 'Beef shawarma plate',
    outletId: 'out-zamalek',
    category: 'mains',
    station: 'grill',
    price: 380,
    sold30: 360,
    active: true,
    note: 'Marinated 24 h, carved to order.',
    components: [
      { ingredientId: 'ing-beef', qty: 0.24 },
      { ingredientId: 'ing-onion', qty: 0.06 },
      { ingredientId: 'ing-spices', qty: 0.012 },
      { ingredientId: 'ing-rice', qty: 0.09 },
      { ingredientId: 'ing-sunflower', qty: 0.02 },
    ],
  },
  {
    _id: 'dish-lamb',
    name: 'Lamb shoulder confit',
    outletId: 'out-zamalek',
    category: 'mains',
    station: 'grill',
    price: 520,
    sold30: 120,
    active: true,
    note: 'Six hours at 140 C, finished on the grill.',
    components: [
      { ingredientId: 'ing-lamb', qty: 0.3 },
      { ingredientId: 'ing-spices', qty: 0.01 },
      { ingredientId: 'ing-potato', qty: 0.2 },
      { ingredientId: 'ing-butter', qty: 0.02 },
    ],
  },
  {
    _id: 'dish-tagine',
    name: 'Chicken thigh tagine',
    outletId: 'out-zamalek',
    category: 'mains',
    station: 'grill',
    price: 340,
    sold30: 300,
    active: true,
    note: 'Cooked to order in the tagine, 18 minutes.',
    components: [
      { ingredientId: 'ing-chicken', qty: 0.28 },
      { ingredientId: 'ing-onion', qty: 0.08 },
      { ingredientId: 'ing-tomato', qty: 0.12 },
      { ingredientId: 'ing-spices', qty: 0.014 },
      { ingredientId: 'ing-olive-oil', qty: 0.02 },
    ],
  },
  {
    _id: 'dish-sayadiyeh',
    name: 'Shrimp sayadiyeh',
    outletId: 'out-maadi',
    category: 'mains',
    station: 'grill',
    price: 460,
    sold30: 140,
    active: true,
    note: 'Rice cooked in the shrimp stock.',
    components: [
      { ingredientId: 'ing-shrimp', qty: 0.18 },
      { ingredientId: 'ing-rice', qty: 0.1 },
      { ingredientId: 'ing-onion', qty: 0.05 },
      { ingredientId: 'ing-spices', qty: 0.01 },
      { ingredientId: 'ing-sunflower', qty: 0.03 },
    ],
  },
  {
    _id: 'dish-ceviche',
    name: 'Sea bass ceviche',
    outletId: 'out-maadi',
    category: 'starters',
    station: 'cold',
    price: 260,
    sold30: 90,
    active: true,
    note: 'Cured 20 minutes, never ahead.',
    components: [
      { ingredientId: 'ing-bass', qty: 0.16 },
      { ingredientId: 'ing-lemon', qty: 0.05 },
      { ingredientId: 'ing-olive-oil', qty: 0.02 },
      { ingredientId: 'ing-onion', qty: 0.02 },
    ],
  },
  {
    _id: 'dish-sourdough',
    name: 'Sourdough & butter',
    outletId: 'out-maadi',
    category: 'starters',
    station: 'cold',
    price: 60,
    sold30: 520,
    active: true,
    note: 'Baked in house twice a day.',
    components: [
      { ingredientId: 'ing-bread-flour', qty: 0.09 },
      { ingredientId: 'ing-butter', qty: 0.02 },
    ],
  },
  {
    _id: 'dish-nemesis',
    name: 'Chocolate nemesis',
    outletId: 'out-zamalek',
    category: 'desserts',
    station: 'pastry',
    price: 190,
    sold30: 240,
    active: true,
    note: 'Baked in a bain-marie, served at room temperature.',
    components: [
      { ingredientId: 'ing-chocolate', qty: 0.09 },
      { ingredientId: 'ing-butter', qty: 0.06 },
      { ingredientId: 'ing-eggs', qty: 0.5 },
      { ingredientId: 'ing-sugar', qty: 0.06 },
      { ingredientId: 'ing-cream', qty: 0.04 },
    ],
  },
  {
    _id: 'dish-basbousa',
    name: 'Basbousa',
    outletId: 'out-maadi',
    category: 'desserts',
    station: 'pastry',
    price: 130,
    sold30: 200,
    active: true,
    note: 'Syrup poured warm, cut to order.',
    components: [
      { ingredientId: 'ing-flour', qty: 0.07 },
      { ingredientId: 'ing-sugar', qty: 0.08 },
      { ingredientId: 'ing-butter', qty: 0.05 },
      { ingredientId: 'ing-milk', qty: 0.05 },
    ],
  },
  {
    _id: 'dish-flat-white',
    name: 'Flat white',
    outletId: 'out-zamalek',
    category: 'drinks',
    station: 'bar',
    price: 85,
    sold30: 780,
    active: true,
    note: 'Double shot, 160 ml milk.',
    components: [
      { ingredientId: 'ing-coffee', qty: 0.018 },
      { ingredientId: 'ing-milk', qty: 0.16 },
    ],
  },
  {
    _id: 'dish-espresso',
    name: 'Espresso',
    outletId: 'out-maadi',
    category: 'drinks',
    station: 'bar',
    price: 55,
    sold30: 640,
    active: true,
    note: '18 g in, 36 g out.',
    components: [{ ingredientId: 'ing-coffee', qty: 0.009 }],
  },
  {
    _id: 'dish-lemonade',
    name: 'Mint lemonade',
    outletId: 'out-zamalek',
    category: 'drinks',
    station: 'bar',
    price: 75,
    sold30: 410,
    active: true,
    note: 'Pressed to order.',
    components: [
      { ingredientId: 'ing-lemon', qty: 0.08 },
      { ingredientId: 'ing-sugar', qty: 0.04 },
    ],
  },
  {
    _id: 'dish-chicken-sandwich',
    name: 'Chicken sandwich',
    outletId: 'out-maadi',
    category: 'mains',
    station: 'grill',
    price: 210,
    sold30: 480,
    active: true,
    note: 'Lunch rush driver, highest volume plate.',
    components: [
      { ingredientId: 'ing-chicken', qty: 0.16 },
      { ingredientId: 'ing-bread-flour', qty: 0.07 },
      { ingredientId: 'ing-tomato', qty: 0.03 },
      { ingredientId: 'ing-sunflower', qty: 0.015 },
    ],
  },
  {
    _id: 'dish-falafel',
    name: 'Falafel plate',
    outletId: 'out-maadi',
    category: 'mains',
    station: 'cold',
    price: 180,
    sold30: 330,
    active: true,
    note: 'Fried to order, tahini on the side.',
    components: [
      { ingredientId: 'ing-chickpeas', qty: 0.14 },
      { ingredientId: 'ing-onion', qty: 0.03 },
      { ingredientId: 'ing-spices', qty: 0.008 },
      { ingredientId: 'ing-sunflower', qty: 0.04 },
      { ingredientId: 'ing-tahini', qty: 0.03 },
    ],
  },
  {
    _id: 'dish-rice-pudding',
    name: 'Rice pudding',
    outletId: 'out-maadi',
    category: 'desserts',
    station: 'pastry',
    price: 110,
    sold30: 160,
    active: true,
    note: 'Set in the tray, scooped cold.',
    components: [
      { ingredientId: 'ing-rice', qty: 0.05 },
      { ingredientId: 'ing-milk', qty: 0.2 },
      { ingredientId: 'ing-sugar', qty: 0.05 },
      { ingredientId: 'ing-cream', qty: 0.03 },
    ],
  },
  {
    _id: 'dish-olive-cake',
    name: 'Olive oil cake',
    outletId: 'out-zamalek',
    category: 'desserts',
    station: 'pastry',
    price: 150,
    sold30: 130,
    active: true,
    note: 'Baked daily, sliced to order.',
    components: [
      { ingredientId: 'ing-flour', qty: 0.08 },
      { ingredientId: 'ing-olive-oil', qty: 0.05 },
      { ingredientId: 'ing-sugar', qty: 0.07 },
      { ingredientId: 'ing-eggs', qty: 0.4 },
      { ingredientId: 'ing-milk', qty: 0.04 },
    ],
  },
]

const today = new Date()
function monthsAgo(n) {
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - n, 12, 9, 0, 0)).toISOString()
}

const priceLog = [
  ['ing-beef', 3, 1280, 1450],
  ['ing-chicken', 2, 395, 420],
  ['ing-lamb', 3, 1620, 1750],
  ['ing-bass', 2, 890, 980],
  ['ing-shrimp', 3, 1150, 1260],
  ['ing-olive-oil', 3, 1050, 1250],
  ['ing-chocolate', 2, 980, 1180],
  ['ing-eggs', 1, 780, 900],
  ['ing-coffee', 3, 1300, 1450],
  ['ing-butter', 2, 590, 640],
  ['ing-flour', 2, 295, 320],
  ['ing-tomato', 1, 210, 240],
].map(([ingredientId, months, from, to]) => ({
  _id: `log-${ingredientId}-${months}`,
  ingredientId,
  at: monthsAgo(months),
  from,
  to,
}))

const client = new MongoClient(uri)
await client.connect()
const db = client.db(dbName)

await Promise.all([
  db.collection('outlets').deleteMany({}),
  db.collection('suppliers').deleteMany({}),
  db.collection('ingredients').deleteMany({}),
  db.collection('dishes').deleteMany({}),
  db.collection('priceLog').deleteMany({}),
])

await db.collection('outlets').insertMany(outlets)
await db.collection('suppliers').insertMany(suppliers)
await db.collection('ingredients').insertMany(ingredients)
await db.collection('dishes').insertMany(dishes)
await db.collection('priceLog').insertMany(priceLog)

console.log(`seeded ${dbName}: ${dishes.length} dishes, ${ingredients.length} ingredients, ${priceLog.length} price changes`)
await client.close()
