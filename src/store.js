// ─────────────────────────────────────────────────────────────
// KhaddarCity data store
// Everything the admin panel edits (categories, products, settings,
// orders) lives here.
// • With Supabase set up (src/config.js) the data is saved online and
//   every customer sees the same products.
// • Without it, data is saved in this browser only (handy for testing).
// The rest of the app doesn't care which one is used.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'
import { seedData } from './seed.js'
import { supabase, isRemote } from './supabase.js'

export { isRemote }

const DATA_KEY = 'kc_data_v1'
const CACHE_KEY = 'kc_remote_cache_v1'
const CART_KEY = 'kc_cart_v1'
const WISH_KEY = 'kc_wish_v1'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (e) {
    console.warn('Could not save', key, e)
    return false
  }
}

function makeStore(key, initial, { persist = true, onChange } = {}) {
  let state = (persist ? read(key, null) : null) ?? initial()
  const listeners = new Set()
  return {
    get: () => state,
    /** set without sending anything to the database */
    replace(value) {
      state = value
      if (persist) write(key, value)
      listeners.forEach((l) => l())
    },
    set(next) {
      const prev = state
      const value = typeof next === 'function' ? next(state) : next
      const ok = persist ? write(key, value) : true
      state = value
      listeners.forEach((l) => l())
      if (onChange) onChange(prev, value)
      return ok
    },
    subscribe(l) {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}

const notify = (msg) => window.dispatchEvent(new CustomEvent('kc:toast', { detail: msg }))

// ---------- local (browser only) mode ----------
function withDefaults(d) {
  const fresh = seedData()
  return { ...d, settings: { ...fresh.settings, ...(d.settings || {}) }, orders: d.orders ?? [], subscribers: d.subscribers ?? [] }
}

// ---------- online (Supabase) mode ----------
const emptyRemote = () => ({ ...seedData(), categories: [], products: [], orders: [], subscribers: [], loading: true })

export const dataStore = isRemote
  ? makeStore(CACHE_KEY, emptyRemote, { onChange: (a, b) => syncDiff(a, b) })
  : makeStore(DATA_KEY, seedData)

if (!isRemote) {
  const d = dataStore.get()
  const merged = withDefaults(d)
  if (JSON.stringify(merged) !== JSON.stringify(d)) dataStore.replace(merged)
}

export const cartStore = makeStore(CART_KEY, () => [])
export const wishStore = makeStore(WISH_KEY, () => [])

const stripPrivate = (settings) => {
  const { adminPassword, ...rest } = settings || {}
  return rest
}

/** Load everything from Supabase. Orders and sign-ups only load for the admin. */
export async function loadRemote({ admin = false } = {}) {
  if (!isRemote) return
  const [cats, prods, sets] = await Promise.all([
    supabase.from('categories').select('data'),
    supabase.from('products').select('data'),
    supabase.from('settings').select('data').eq('id', 1).maybeSingle(),
  ])
  const err = cats.error || prods.error || sets.error
  if (err) {
    console.error(err)
    notify('Could not load the store. Check the internet connection and try again.')
    dataStore.replace({ ...dataStore.get(), loading: false })
    return
  }
  let orders = dataStore.get().orders || []
  let subscribers = dataStore.get().subscribers || []
  if (admin) {
    const [o, s] = await Promise.all([
      supabase.from('orders').select('data').order('created_at', { ascending: false }),
      supabase.from('subscribers').select('email, created_at').order('created_at', { ascending: false }),
    ])
    orders = (o.data || []).map((r) => r.data)
    subscribers = (s.data || []).map((r) => ({ email: r.email, at: new Date(r.created_at).getTime() }))
  }
  const fresh = seedData()
  dataStore.replace({
    categories: (cats.data || []).map((r) => r.data),
    products: (prods.data || []).map((r) => r.data),
    settings: { ...fresh.settings, ...(sets.data?.data || {}) },
    orders,
    subscribers,
    loading: false,
    empty: !sets.data && !(cats.data || []).length,
  })
}

/** First admin login on an empty database: upload the starting categories/products */
export async function seedRemoteIfEmpty() {
  if (!isRemote || !dataStore.get().empty) return false
  const seed = seedData()
  const cur = dataStore.get()
  dataStore.set({ ...seed, orders: cur.orders, subscribers: cur.subscribers, empty: false, loading: false })
  return true
}

let syncing = Promise.resolve()
function syncDiff(prev, next) {
  syncing = syncing.then(() => pushDiff(prev, next)).catch((e) => {
    console.error(e)
    notify('Could not save online: ' + (e.message || 'please try again') + '. Reloading…')
    return loadRemote({ admin: true })
  })
}

async function pushDiff(prev, next) {
  const check = (r) => { if (r.error) throw r.error }
  for (const table of ['categories', 'products']) {
    const before = new Map((prev[table] || []).map((x) => [x.id, x]))
    const after = new Map((next[table] || []).map((x) => [x.id, x]))
    const upserts = [...after.values()].filter((x) => JSON.stringify(x) !== JSON.stringify(before.get(x.id)))
    const removed = [...before.keys()].filter((id) => !after.has(id))
    if (upserts.length) check(await supabase.from(table).upsert(upserts.map((x) => ({ id: x.id, data: x, updated_at: new Date().toISOString() }))))
    if (removed.length) check(await supabase.from(table).delete().in('id', removed))
  }
  if (JSON.stringify(stripPrivate(prev.settings)) !== JSON.stringify(stripPrivate(next.settings))) {
    check(await supabase.from('settings').upsert({ id: 1, data: stripPrivate(next.settings) }))
  }
  // orders: customers can only add; the admin can also change status or remove
  const ob = new Map((prev.orders || []).map((o) => [o.key, o]))
  const oa = new Map((next.orders || []).map((o) => [o.key, o]))
  for (const o of oa.values()) {
    if (!ob.has(o.key)) check(await supabase.from('orders').insert({ key: o.key, data: o }))
    else if (JSON.stringify(o) !== JSON.stringify(ob.get(o.key))) check(await supabase.from('orders').update({ data: o }).eq('key', o.key))
  }
  const goneOrders = [...ob.keys()].filter((k) => !oa.has(k))
  if (goneOrders.length) check(await supabase.from('orders').delete().in('key', goneOrders))
  // newsletter sign-ups
  const sb = new Set((prev.subscribers || []).map((s) => s.email + s.at))
  for (const s of next.subscribers || []) {
    if (!sb.has(s.email + s.at)) check(await supabase.from('subscribers').insert({ email: s.email }))
  }
}

// ---------- admin login ----------
export async function adminSignIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return error.message === 'Invalid login credentials' ? 'Email or password is not right.' : error.message
  const { data: ok, error: e2 } = await supabase.rpc('is_admin')
  if (e2 || !ok) {
    await supabase.auth.signOut()
    return 'This account is not an admin. Add its email to the admins table in Supabase.'
  }
  return ''
}
export async function adminSession() {
  if (!isRemote) return false
  const { data } = await supabase.auth.getSession()
  if (!data.session) return false
  const { data: ok } = await supabase.rpc('is_admin')
  return !!ok
}
export const adminSignOut = () => supabase?.auth.signOut()
export async function changeAdminPassword(pw) {
  const { error } = await supabase.auth.updateUser({ password: pw })
  return error ? error.message : ''
}

/** Photos: uploaded to Supabase Storage when online, kept inline otherwise */
export async function uploadImage(file) {
  const dataUrl = await fileToDataUrl(file, isRemote ? 1400 : 1000, isRemote ? 0.85 : 0.8)
  if (!isRemote) return dataUrl
  const blob = await (await fetch(dataUrl)).blob()
  const path = `${new Date().getFullYear()}/${uid('img')}.jpg`
  const { error } = await supabase.storage.from('images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from('images').getPublicUrl(path).data.publicUrl
}

export const useData = () => useSyncExternalStore(dataStore.subscribe, dataStore.get)
export const useCart = () => useSyncExternalStore(cartStore.subscribe, cartStore.get)
export const useWish = () => useSyncExternalStore(wishStore.subscribe, wishStore.get)

export const uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3)

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'category'

export const formatPKR = (n) => 'PKR ' + Number(n || 0).toLocaleString('en-PK')

// ---------- helpers on data ----------
export const topCategories = (d) =>
  d.categories.filter((c) => !c.parentId).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
export const childrenOf = (d, id) =>
  d.categories.filter((c) => c.parentId === id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
export const categoryBySlug = (d, slug) => d.categories.find((c) => c.slug === slug)
export const categoryById = (d, id) => d.categories.find((c) => c.id === id)
/** A category's products, including products in its sub-categories */
export const productsInCategory = (d, catId) => {
  const ids = new Set([catId, ...childrenOf(d, catId).map((c) => c.id)])
  return d.products.filter((p) => ids.has(p.categoryId))
}
export const productImage = (p) => (p?.images && p.images[0]) || ''

// ---------- cart ----------
export function addToCart(productId, qty = 1, option = '') {
  cartStore.set((cart) => {
    const i = cart.findIndex((l) => l.productId === productId && l.option === option)
    if (i >= 0) {
      const next = [...cart]
      next[i] = { ...next[i], qty: next[i].qty + qty }
      return next
    }
    return [...cart, { productId, qty, option }]
  })
}
export const setCartQty = (index, qty) =>
  cartStore.set((cart) => (qty <= 0 ? cart.filter((_, i) => i !== index) : cart.map((l, i) => (i === index ? { ...l, qty } : l))))
export const clearCart = () => cartStore.set([])

export const toggleWish = (productId) =>
  wishStore.set((w) => (w.includes(productId) ? w.filter((x) => x !== productId) : [...w, productId]))

/** Shrinks an uploaded photo so it fits in browser storage */
export function fileToDataUrl(file, maxSize = 1000, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export const resetAllData = () => dataStore.set(seedData())
