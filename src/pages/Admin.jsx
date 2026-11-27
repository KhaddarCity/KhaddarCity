import { useEffect, useMemo, useState } from 'react'
import {
  useData, dataStore, uid, slugify, formatPKR, topCategories, childrenOf, categoryById,
  productImage, uploadImage, resetAllData, isRemote, loadRemote, seedRemoteIfEmpty,
  adminSignIn, adminSession, adminSignOut, changeAdminPassword,
} from '../store.js'
import { img } from '../seed.js'
import * as Icon from '../components/Icons.jsx'

// ─── Admin panel (open with #admin) ───
// With Supabase: real email + password login (Supabase Auth), and only emails
// listed in the `admins` table can change anything.
// Without Supabase: a simple password that only keeps casual visitors out.
export default function Admin() {
  const d = useData()
  const [authed, setAuthed] = useState(() => {
    if (isRemote) return null // checking
    try { return sessionStorage.getItem('kc_admin') === '1' } catch { return false }
  })
  const [tab, setTab] = useState('products')
  useEffect(() => {
    if (isRemote) adminSession().then(setAuthed)
  }, [])
  useEffect(() => {
    if (!isRemote || !authed) return
    loadRemote({ admin: true }).then(async () => {
      if (await seedRemoteIfEmpty()) notify('Your database was empty, so the starting categories and products were added.')
    })
  }, [authed])
  if (authed === null) return <div className="admin-login"><p className="muted">Loading…</p></div>
  if (!authed) return <Login onOk={() => setAuthed(true)} password={d.settings.adminPassword} />
  const logout = async () => {
    if (isRemote) await adminSignOut()
    try { sessionStorage.removeItem('kc_admin') } catch {}
    setAuthed(false)
  }

  const tabs = [
    ['products', 'Products', d.products.length],
    ['categories', 'Categories', d.categories.length],
    ['orders', 'Orders', (d.orders || []).filter((o) => o.status === 'New').length || ''],
    ['footer', 'Footer & Contact'],
    ['payments', 'Payments'],
    ['content', 'Homepage'],
    ['settings', 'Settings'],
  ]
  return (
    <div className="admin">
      <aside className="admin-side">
        <a href="#home" className="wordmark light">Khaddar<span>City</span></a>
        <span className="admin-badge">Admin</span>
        <nav>
          {tabs.map(([k, label, n]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {label}{n ? <span className="count">{n}</span> : null}
            </button>
          ))}
        </nav>
        <div className="admin-side-foot">
          <a href="#home" className="btn btn-gold btn-sm">View store</a>
          <button className="link-plain" onClick={logout}>Log out</button>
        </div>
      </aside>
      <div className="admin-main">
        {tab === 'products' && <Products />}
        {tab === 'categories' && <Categories />}
        {tab === 'orders' && <Orders />}
        {tab === 'footer' && <FooterSettings />}
        {tab === 'content' && <ContentSettings />}
        {tab === 'payments' && <PaymentSettings />}
        {tab === 'settings' && <GeneralSettings />}
      </div>
    </div>
  )
}

function Login({ onOk, password }) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (isRemote) {
      setBusy(true)
      const msg = await adminSignIn(email.trim(), pw)
      setBusy(false)
      if (msg) setErr(msg)
      else onOk()
      return
    }
    if (pw === password) {
      try { sessionStorage.setItem('kc_admin', '1') } catch {}
      onOk()
    } else setErr('That password is not right. Try again.')
  }
  return (
    <div className="admin-login">
      <form onSubmit={submit} className="login-card">
        <a href="#home" className="wordmark">Khaddar<span>City</span></a>
        <h1 className="h-lg">Admin panel</h1>
        {isRemote && (
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input id="admin-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr('') }} autoFocus autoComplete="username" />
          </div>
        )}
        <div className="field">
          <label htmlFor="admin-pw">Password</label>
          <input id="admin-pw" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} autoFocus={!isRemote} autoComplete="current-password" />
          {err && <span className="form-error">{err}</span>}
        </div>
        <button className="btn btn-maroon btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        {!isRemote && <p className="muted small">First time? The starting password is <code>khaddar123</code>. Change it in Settings.</p>}
        <a href="#home" className="link-gold small">Back to store</a>
      </form>
    </div>
  )
}

const notify = (msg) => window.dispatchEvent(new CustomEvent('kc:toast', { detail: msg }))
function save(updater, okMsg) {
  const ok = dataStore.set(updater)
  if (!ok) notify('Could not save: browser storage is full. Use smaller photos or remove some.')
  else if (okMsg) notify(okMsg)
  return ok
}

function AdminHead({ title, sub, children }) {
  return (
    <div className="admin-head">
      <div>
        <h1 className="h-lg">{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      <div className="admin-head-actions">{children}</div>
    </div>
  )
}

function ConfirmButton({ onConfirm, label = 'Delete', confirmLabel = 'Yes, delete', className = 'btn-danger-ghost' }) {
  const [ask, setAsk] = useState(false)
  if (!ask) return <button className={'btn btn-sm ' + className} onClick={() => setAsk(true)}><Icon.Trash size={15} /> {label}</button>
  return (
    <span className="confirm-inline">
      <button className="btn btn-sm btn-danger" onClick={() => { setAsk(false); onConfirm() }}>{confirmLabel}</button>
      <button className="btn btn-sm btn-outline" onClick={() => setAsk(false)}>Cancel</button>
    </span>
  )
}

// ───────── Category options (with sub-categories indented) ─────────
function CategoryOptions({ d }) {
  return topCategories(d).map((c) => [
    <option key={c.id} value={c.id}>{c.name}</option>,
    ...childrenOf(d, c.id).map((k) => <option key={k.id} value={k.id}>   └ {k.name}</option>),
  ])
}

// ───────── Image picker: upload from phone/computer or paste a link ─────────
function ImagePicker({ images, onChange, multiple = true, idPrefix }) {
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const onFiles = async (files) => {
    setBusy(true)
    try {
      const out = []
      for (const f of files) if (f.type.startsWith('image/')) out.push(await uploadImage(f))
      onChange(multiple ? [...images, ...out] : out.slice(0, 1))
    } catch {
      notify('That photo could not be uploaded. Try a JPG or PNG, and check the internet connection.')
    }
    setBusy(false)
  }
  const move = (i, dir) => {
    const next = [...images]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="img-picker">
      <div className="img-list">
        {images.map((src, i) => (
          <div key={i} className="img-thumb">
            <img src={img(src)} alt="" />
            {i === 0 && multiple && <span className="img-main">Main</span>}
            <div className="img-thumb-actions">
              {multiple && i > 0 && <button type="button" onClick={() => move(i, -1)} aria-label="Move left">←</button>}
              <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label="Remove image"><Icon.Close size={14} /></button>
            </div>
          </div>
        ))}
        <label className="img-add" htmlFor={idPrefix + '-file'}>
          <Icon.Upload />
          <span>{busy ? 'Adding…' : multiple ? 'Upload photos' : images.length ? 'Replace photo' : 'Upload photo'}</span>
          <input id={idPrefix + '-file'} type="file" accept="image/*" multiple={multiple} onChange={(e) => { onFiles([...e.target.files]); e.target.value = '' }} hidden />
        </label>
      </div>
      <div className="img-url">
        <input id={idPrefix + '-url'} placeholder="…or paste an image link (https://...)" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="btn btn-sm btn-outline" onClick={() => { if (url.trim()) { onChange(multiple ? [...images, url.trim()] : [url.trim()]); setUrl('') } }}>Add link</button>
      </div>
    </div>
  )
}

// ───────────────────────── PRODUCTS ─────────────────────────
function Products() {
  const d = useData()
  const [editing, setEditing] = useState(null)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const list = useMemo(() => d.products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q.toLowerCase())) return false
    if (cat) {
      const ids = [cat, ...childrenOf(d, cat).map((c) => c.id)]
      if (!ids.includes(p.categoryId)) return false
    }
    return true
  }), [d, q, cat])

  if (editing) return <ProductEditor initial={editing} onDone={() => setEditing(null)} />

  const blank = { id: '', name: '', categoryId: d.categories[0]?.id || '', price: '', comparePrice: '', images: [], inStock: true, bestseller: false, sizes: '', description: '' }
  const patch = (id, change) => save((dd) => ({ ...dd, products: dd.products.map((p) => (p.id === id ? { ...p, ...change } : p)) }))

  return (
    <>
      <AdminHead title="Products" sub="Add, edit or remove what you sell. Products appear on the store under their category.">
        <button className="btn btn-maroon" onClick={() => setEditing(blank)} disabled={!d.categories.length}><Icon.Plus size={16} /> Add product</button>
      </AdminHead>
      {!d.categories.length && <p className="notice">Add a category first, then you can add products to it.</p>}
      <div className="admin-filters">
        <input id="prod-search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="prod-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          <CategoryOptions d={d} />
        </select>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Product</th><th>Category</th><th>Price</th><th>In stock</th><th>Bestseller</th><th /></tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const c = categoryById(d, p.categoryId)
              return (
                <tr key={p.id}>
                  <td>
                    <button className="prod-cell" onClick={() => setEditing(p)}>
                      {productImage(p) ? <img src={img(productImage(p))} alt="" /> : <span className="noimg" />}
                      <span>{p.name}</span>
                    </button>
                  </td>
                  <td>{c ? c.name : <span className="form-error">No category</span>}</td>
                  <td className="num">{formatPKR(p.price)}</td>
                  <td><Toggle id={'stock-' + p.id} checked={p.inStock} onChange={(v) => patch(p.id, { inStock: v })} /></td>
                  <td><Toggle id={'best-' + p.id} checked={p.bestseller} onChange={(v) => patch(p.id, { bestseller: v })} /></td>
                  <td><div className="row-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => setEditing(p)}><Icon.Edit size={15} /> Edit</button>
                    <ConfirmButton onConfirm={() => save((dd) => ({ ...dd, products: dd.products.filter((x) => x.id !== p.id) }), 'Product deleted')} />
                  </div></td>
                </tr>
              )
            })}
            {list.length === 0 && <tr><td colSpan="6" className="muted center">No products match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Toggle({ id, checked, onChange }) {
  return (
    <label className="toggle" htmlFor={id}>
      <input id={id} type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  )
}

function ProductEditor({ initial, onDone }) {
  const d = useData()
  const [p, setP] = useState({ ...initial, images: [...(initial.images || [])] })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!p.name.trim()) return setErr('Give the product a name.')
    if (!p.categoryId) return setErr('Choose a category.')
    if (!(Number(p.price) > 0)) return setErr('Enter a price in PKR.')
    const clean = { ...p, name: p.name.trim(), price: Number(p.price), comparePrice: Number(p.comparePrice) || 0 }
    const ok = save((dd) => {
      if (clean.id) return { ...dd, products: dd.products.map((x) => (x.id === clean.id ? clean : x)) }
      return { ...dd, products: [{ ...clean, id: uid('p'), createdAt: Date.now() }, ...dd.products] }
    }, clean.id ? 'Product updated' : 'Product added')
    if (ok) onDone()
  }
  return (
    <form onSubmit={submit} className="editor">
      <AdminHead title={p.id ? 'Edit product' : 'New product'}>
        <button type="button" className="btn btn-outline" onClick={onDone}>Cancel</button>
        <button className="btn btn-maroon">Save product</button>
      </AdminHead>
      {err && <p className="notice error">{err}</p>}
      <div className="editor-grid">
        <div className="panel">
          <div className="field"><label htmlFor="pe-name">Product name</label><input id="pe-name" value={p.name} onChange={set('name')} placeholder="e.g. Karim Cotton Kurta" /></div>
          <div className="field">
            <label htmlFor="pe-cat">Category</label>
            <select id="pe-cat" value={p.categoryId} onChange={set('categoryId')}><CategoryOptions d={d} /></select>
          </div>
          <div className="two">
            <div className="field"><label htmlFor="pe-price">Price (PKR)</label><input id="pe-price" inputMode="numeric" value={p.price} onChange={set('price')} placeholder="4850" /></div>
            <div className="field"><label htmlFor="pe-compare">Old price, for a sale (optional)</label><input id="pe-compare" inputMode="numeric" value={p.comparePrice || ''} onChange={set('comparePrice')} placeholder="5500" /></div>
          </div>
          <div className="field"><label htmlFor="pe-sizes">Sizes (comma separated, leave empty for unstitched)</label><input id="pe-sizes" value={p.sizes} onChange={set('sizes')} placeholder="S, M, L, XL" /></div>
          <div className="field"><label htmlFor="pe-desc">Description</label><textarea id="pe-desc" rows="5" value={p.description} onChange={set('description')} placeholder="Fabric, colour, what's included (shirt, trouser, dupatta)…" /></div>
          <div className="check-row">
            <label htmlFor="pe-stock"><input id="pe-stock" type="checkbox" checked={p.inStock} onChange={set('inStock')} /> In stock</label>
            <label htmlFor="pe-best"><input id="pe-best" type="checkbox" checked={p.bestseller} onChange={set('bestseller')} /> Show as Bestseller</label>
          </div>
        </div>
        <div className="panel">
          <span className="label">Photos</span>
          <p className="muted small">The first photo is the main one. Upload straight from your phone or computer.</p>
          <ImagePicker images={p.images} onChange={(images) => setP({ ...p, images })} idPrefix="pe-img" />
        </div>
      </div>
    </form>
  )
}

// ───────────────────────── CATEGORIES ─────────────────────────
function Categories() {
  const d = useData()
  const [editing, setEditing] = useState(null)
  if (editing) return <CategoryEditor initial={editing} onDone={() => setEditing(null)} />
  const blank = (parentId = null) => ({ id: '', name: '', slug: '', parentId, eyebrow: '', tagline: '', image: '', showInMenu: true })

  const move = (c, dir) => {
    const siblings = d.categories.filter((x) => x.parentId === c.parentId).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    const i = siblings.findIndex((x) => x.id === c.id)
    const j = i + dir
    if (j < 0 || j >= siblings.length) return
    ;[siblings[i], siblings[j]] = [siblings[j], siblings[i]]
    const order = Object.fromEntries(siblings.map((s, k) => [s.id, k + 1]))
    save((dd) => ({ ...dd, categories: dd.categories.map((x) => (x.id in order ? { ...x, order: order[x.id] } : x)) }))
  }
  const remove = (c) => {
    const kidIds = childrenOf(d, c.id).map((k) => k.id)
    const ids = [c.id, ...kidIds]
    save((dd) => ({
      ...dd,
      categories: dd.categories.filter((x) => !ids.includes(x.id)),
      products: dd.products.filter((p) => !ids.includes(p.categoryId)),
    }), 'Category deleted')
  }

  const Row = ({ c, sub }) => {
    const count = d.products.filter((p) => p.categoryId === c.id).length
    const kids = childrenOf(d, c.id)
    const total = count + kids.reduce((s, k) => s + d.products.filter((p) => p.categoryId === k.id).length, 0)
    return (
      <div className={'cat-row' + (sub ? ' sub' : '')}>
        <div className="cat-row-main">
          <div className="order-btns">
            <button onClick={() => move(c, -1)} aria-label="Move up">▲</button>
            <button onClick={() => move(c, 1)} aria-label="Move down">▼</button>
          </div>
          {c.image ? <img src={img(c.image)} alt="" /> : <span className="noimg" />}
          <div>
            <strong>{c.name}</strong>
            <small className="muted">{total} products{!sub && kids.length ? ` · ${kids.length} sub-categories` : ''}{c.showInMenu === false ? ' · hidden from menu' : ''}</small>
          </div>
        </div>
        <div className="row-actions">
          {!sub && <button className="btn btn-sm btn-outline" onClick={() => setEditing(blank(c.id))}><Icon.Plus size={15} /> Sub-category</button>}
          <button className="btn btn-sm btn-outline" onClick={() => setEditing(c)}><Icon.Edit size={15} /> Edit</button>
          <ConfirmButton onConfirm={() => remove(c)} confirmLabel={total ? `Delete with ${total} products` : 'Yes, delete'} />
        </div>
      </div>
    )
  }

  return (
    <>
      <AdminHead title="Categories" sub="Top-level categories show in the main menu. Sub-categories (like Women → Pret) show in a dropdown under their parent.">
        <button className="btn btn-maroon" onClick={() => setEditing(blank())}><Icon.Plus size={16} /> Add category</button>
      </AdminHead>
      <div className="cat-list">
        {topCategories(d).map((c) => (
          <div key={c.id} className="cat-group">
            <Row c={c} />
            {childrenOf(d, c.id).map((k) => <Row key={k.id} c={k} sub />)}
          </div>
        ))}
        {d.categories.length === 0 && <p className="muted">No categories yet. Add your first one, for example "Men" or "Women".</p>}
      </div>
    </>
  )
}

function CategoryEditor({ initial, onDone }) {
  const d = useData()
  const [c, setC] = useState({ ...initial })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setC({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const hasKids = c.id && childrenOf(d, c.id).length > 0
  const submit = (e) => {
    e.preventDefault()
    if (!c.name.trim()) return setErr('Give the category a name.')
    let slug = slugify(c.slug || c.name)
    const taken = (s) => d.categories.some((x) => x.slug === s && x.id !== c.id)
    let n = 2
    const base = slug
    while (taken(slug)) slug = base + '-' + n++
    const clean = { ...c, name: c.name.trim(), slug, parentId: c.parentId || null }
    const ok = save((dd) => {
      if (clean.id) return { ...dd, categories: dd.categories.map((x) => (x.id === clean.id ? clean : x)) }
      const siblings = dd.categories.filter((x) => x.parentId === clean.parentId)
      const order = Math.max(0, ...siblings.map((x) => x.order ?? 0)) + 1
      return { ...dd, categories: [...dd.categories, { ...clean, id: uid('cat'), order }] }
    }, clean.id ? 'Category updated' : 'Category added. It now shows in the menu.')
    if (ok) onDone()
  }
  return (
    <form onSubmit={submit} className="editor">
      <AdminHead title={c.id ? 'Edit category' : 'New category'}>
        <button type="button" className="btn btn-outline" onClick={onDone}>Cancel</button>
        <button className="btn btn-maroon">Save category</button>
      </AdminHead>
      {err && <p className="notice error">{err}</p>}
      <div className="editor-grid">
        <div className="panel">
          <div className="field"><label htmlFor="ce-name">Category name</label><input id="ce-name" value={c.name} onChange={set('name')} placeholder="e.g. Women Pret" /></div>
          <div className="field">
            <label htmlFor="ce-parent">Put it under</label>
            <select id="ce-parent" value={c.parentId || ''} onChange={set('parentId')} disabled={hasKids}>
              <option value="">Nothing (main menu item)</option>
              {topCategories(d).filter((x) => x.id !== c.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            {hasKids && <small className="muted">This category has sub-categories, so it stays in the main menu.</small>}
          </div>
          <div className="field"><label htmlFor="ce-eyebrow">Small label above the name (optional)</label><input id="ce-eyebrow" value={c.eyebrow || ''} onChange={set('eyebrow')} placeholder="e.g. Signature" /></div>
          <div className="field"><label htmlFor="ce-tag">Short line about it (optional)</label><input id="ce-tag" value={c.tagline || ''} onChange={set('tagline')} placeholder="e.g. Stitched khaddar for every day." /></div>
          <div className="field"><label htmlFor="ce-slug">Web address name (optional)</label><input id="ce-slug" value={c.slug || ''} onChange={set('slug')} placeholder={slugify(c.name || 'women-pret')} /></div>
          <div className="check-row">
            <label htmlFor="ce-menu"><input id="ce-menu" type="checkbox" checked={c.showInMenu !== false} onChange={set('showInMenu')} /> Show in the menu</label>
          </div>
        </div>
        <div className="panel">
          <span className="label">Cover photo</span>
          <p className="muted small">Used on the homepage collection cards and at the top of the category page.</p>
          <ImagePicker images={c.image ? [c.image] : []} multiple={false} onChange={(imgs) => setC({ ...c, image: imgs[0] || '' })} idPrefix="ce-img" />
        </div>
      </div>
    </form>
  )
}

// ───────────────────────── ORDERS ─────────────────────────
function Orders() {
  const d = useData()
  const orders = d.orders || []
  const setStatus = (key, status) => save((dd) => ({ ...dd, orders: dd.orders.map((o) => (o.key === key ? { ...o, status } : o)) }))
  return (
    <>
      <AdminHead title="Orders" sub="Orders placed through checkout. Call the customer to confirm, then update the status.">
        {isRemote && <button className="btn btn-outline" onClick={() => loadRemote({ admin: true }).then(() => notify('Orders refreshed'))}>Refresh</button>}
      </AdminHead>
      {orders.length === 0 && <p className="muted">No orders yet. They will appear here when customers check out.</p>}
      <div className="orders">
        {orders.map((o) => (
          <div key={o.key} className="order panel">
            <div className="order-top">
              <div>
                <strong>{o.id}</strong>
                <small className="muted"> · {new Date(o.at).toLocaleString('en-PK')}</small>
              </div>
              <select id={'os-' + o.key} value={o.status} onChange={(e) => setStatus(o.key, e.target.value)} className={'status s-' + o.status.toLowerCase()}>
                {['New', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="order-body">
              <div>
                <span className="label">Customer</span>
                <p>{o.customer.name}<br /><span className="selectable">{o.customer.phone}</span><br />{o.customer.address}, {o.customer.city}</p>
                <p className="muted small">{o.customer.payment}{o.customer.notes ? ' · ' + o.customer.notes : ''}</p>
              </div>
              <div>
                <span className="label">Items</span>
                <ul className="order-items">
                  {o.items.map((i, k) => <li key={k}>{i.name}{i.option ? ` (${i.option})` : ''} × {i.qty} <span>{formatPKR(i.price * i.qty)}</span></li>)}
                  <li className="total">Total incl. delivery <span>{formatPKR(o.total)}</span></li>
                </ul>
              </div>
            </div>
            <div className="row-actions">
              <a className="btn btn-sm btn-outline" target="_blank" rel="noopener noreferrer" href={'https://wa.me/' + o.customer.phone.replace(/\D/g, '').replace(/^0/, '92')}><Icon.Whatsapp size={15} /> WhatsApp customer</a>
              <ConfirmButton onConfirm={() => save((dd) => ({ ...dd, orders: dd.orders.filter((x) => x.key !== o.key) }), 'Order removed')} label="Remove" confirmLabel="Yes, remove" />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// ───────────────────────── SETTINGS HELPERS ─────────────────────────
function useSettingsForm(keys) {
  const d = useData()
  const [form, setForm] = useState(() => Object.fromEntries(keys.map((k) => [k, structuredClone(d.settings[k] ?? '')])))
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = (extra = {}) => (e) => {
    e.preventDefault()
    save((dd) => ({ ...dd, settings: { ...dd.settings, ...form, ...extra } }), 'Saved')
  }
  return { form, setForm, set, submit }
}

function LinkListEditor({ id, items, onChange, labelPh = 'Link text', urlPh = 'https://…' }) {
  return (
    <div className="link-list">
      {items.map((l, i) => (
        <div key={i} className="link-item">
          <input id={`${id}-l-${i}`} aria-label="Link text" value={l.label} placeholder={labelPh} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <input id={`${id}-u-${i}`} aria-label="Link address" value={l.url} placeholder={urlPh} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
          <button type="button" className="icon-btn" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove link"><Icon.Trash size={16} /></button>
        </div>
      ))}
      <button type="button" className="btn btn-sm btn-outline" onClick={() => onChange([...items, { label: '', url: '' }])}><Icon.Plus size={15} /> Add link</button>
    </div>
  )
}

function FooterSettings() {
  const { form, setForm, set, submit } = useSettingsForm(['email', 'phone', 'whatsapp', 'address', 'instagram', 'instagramHandle', 'facebook', 'tiktok', 'youtube', 'footerSupport', 'footerLegal'])
  const F = (k, label, ph) => (
    <div className="field"><label htmlFor={'fs-' + k}>{label}</label><input id={'fs-' + k} value={form[k]} onChange={set(k)} placeholder={ph} /></div>
  )
  return (
    <form onSubmit={submit()}>
      <AdminHead title="Footer & Contact" sub="Everything in the footer at the bottom of the store. The Shop column fills itself from your categories.">
        <button className="btn btn-maroon">Save changes</button>
      </AdminHead>
      <div className="editor-grid">
        <div className="panel">
          <span className="label">Contact details</span>
          {F('email', 'Email', 'hello@khaddarcity.pk')}
          {F('phone', 'Phone', '+92 300 1234567')}
          {F('whatsapp', 'WhatsApp number (digits only, with 92)', '923001234567')}
          {F('address', 'Address line', 'Kamalia, Punjab')}
          <span className="label">Social links (leave empty to hide)</span>
          {F('instagram', 'Instagram link', 'https://instagram.com/khaddarcity')}
          {F('instagramHandle', 'Instagram handle', '@khaddarcity')}
          {F('facebook', 'Facebook link', 'https://facebook.com/…')}
          {F('tiktok', 'TikTok link', 'https://tiktok.com/@…')}
          {F('youtube', 'YouTube link', 'https://youtube.com/@…')}
        </div>
        <div className="panel">
          <span className="label">Support column</span>
          <p className="muted small">Use a full link (https://…) or a page on this site like #faq or #contact.</p>
          <LinkListEditor id="fsup" items={form.footerSupport || []} onChange={(v) => setForm({ ...form, footerSupport: v })} />
          <span className="label">Bottom links</span>
          <LinkListEditor id="flegal" items={form.footerLegal || []} onChange={(v) => setForm({ ...form, footerLegal: v })} />
        </div>
      </div>
    </form>
  )
}

function PaymentSettings() {
  const { form, set, submit } = useSettingsForm(['bankName', 'accountTitle', 'accountNumber', 'iban', 'walletNumber', 'walletName', 'deliveryFee', 'freeDeliveryOver'])
  const F = (k, label, ph) => (
    <div className="field"><label htmlFor={'ps-' + k}>{label}</label><input id={'ps-' + k} value={form[k]} onChange={set(k)} placeholder={ph} /></div>
  )
  return (
    <form onSubmit={submit()}>
      <AdminHead title="Payments" sub="When a customer picks Bank Transfer or JazzCash/Easypaisa, these details show on screen after the order and go into their WhatsApp message. Leave a field empty to hide it.">
        <button className="btn btn-maroon">Save changes</button>
      </AdminHead>
      <div className="editor-grid">
        <div className="panel">
          <span className="label">Bank transfer</span>
          {F('bankName', 'Bank name', 'e.g. Meezan Bank')}
          {F('accountTitle', 'Account title', 'e.g. KhaddarCity')}
          {F('accountNumber', 'Account number', '0123 4567890123')}
          {F('iban', 'IBAN', 'PK00 XXXX 0000 0000 0000 0000')}
        </div>
        <div className="panel">
          <span className="label">JazzCash / Easypaisa</span>
          {F('walletNumber', 'Mobile account number', '0300 1234567')}
          {F('walletName', 'Name on the account', 'e.g. Manahil F.')}
          <span className="label">Delivery charges</span>
          <div className="two">
            {F('deliveryFee', 'Delivery charge (PKR)', '250')}
            {F('freeDeliveryOver', 'Free delivery over (PKR)', '7000')}
          </div>
        </div>
      </div>
    </form>
  )
}

function ContentSettings() {
  const { form, setForm, set, submit } = useSettingsForm(['announcement', 'heroEyebrow', 'heroTitle', 'heroSubtitle', 'heroImage', 'deliveryFee', 'freeDeliveryOver', 'testimonials', 'faqs'])
  const upd = (k, i, field) => (e) => setForm({ ...form, [k]: form[k].map((x, j) => (j === i ? { ...x, [field]: field === 'rating' ? Number(e.target.value) : e.target.value } : x)) })
  return (
    <form onSubmit={submit({ testimonialsAreSamples: false })}>
      <AdminHead title="Homepage" sub="Top banner, hero text, delivery charges, reviews and FAQs.">
        <button className="btn btn-maroon">Save changes</button>
      </AdminHead>
      <div className="editor-grid">
        <div className="panel">
          <div className="field"><label htmlFor="cs-ann">Announcement bar (leave empty to hide)</label><input id="cs-ann" value={form.announcement} onChange={set('announcement')} /></div>
          <div className="field"><label htmlFor="cs-he">Hero small label</label><input id="cs-he" value={form.heroEyebrow} onChange={set('heroEyebrow')} /></div>
          <div className="field"><label htmlFor="cs-ht">Hero headline</label><input id="cs-ht" value={form.heroTitle} onChange={set('heroTitle')} /></div>
          <div className="field"><label htmlFor="cs-hs">Hero text</label><textarea id="cs-hs" rows="3" value={form.heroSubtitle} onChange={set('heroSubtitle')} /></div>
          <span className="label">Hero photo</span>
          <ImagePicker images={form.heroImage ? [form.heroImage] : []} multiple={false} onChange={(v) => setForm({ ...form, heroImage: v[0] || '' })} idPrefix="cs-hero" />
          <div className="two">
            <div className="field"><label htmlFor="cs-fee">Delivery charge (PKR)</label><input id="cs-fee" inputMode="numeric" value={form.deliveryFee} onChange={set('deliveryFee')} /></div>
            <div className="field"><label htmlFor="cs-free">Free delivery over (PKR)</label><input id="cs-free" inputMode="numeric" value={form.freeDeliveryOver} onChange={set('freeDeliveryOver')} /></div>
          </div>
        </div>
        <div className="panel">
          <span className="label">Customer reviews</span>
          {form.testimonials.map((t, i) => (
            <div key={i} className="sub-panel">
              <div className="two">
                <input id={`t-n-${i}`} aria-label="Name" placeholder="Name" value={t.name} onChange={upd('testimonials', i, 'name')} />
                <input id={`t-c-${i}`} aria-label="City" placeholder="City" value={t.city} onChange={upd('testimonials', i, 'city')} />
              </div>
              <textarea id={`t-q-${i}`} aria-label="Review" rows="2" placeholder="What they said" value={t.quote} onChange={upd('testimonials', i, 'quote')} />
              <div className="row-between">
                <select id={`t-r-${i}`} aria-label="Stars" value={t.rating} onChange={upd('testimonials', i, 'rating')}>{[5, 4, 3].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
                <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => setForm({ ...form, testimonials: form.testimonials.filter((_, j) => j !== i) })}><Icon.Trash size={15} /> Remove</button>
              </div>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setForm({ ...form, testimonials: [...form.testimonials, { name: '', city: '', rating: 5, quote: '' }] })}><Icon.Plus size={15} /> Add review</button>

          <span className="label">FAQs</span>
          {form.faqs.map((f, i) => (
            <div key={i} className="sub-panel">
              <input id={`f-q-${i}`} aria-label="Question" placeholder="Question" value={f.q} onChange={upd('faqs', i, 'q')} />
              <textarea id={`f-a-${i}`} aria-label="Answer" rows="2" placeholder="Answer" value={f.a} onChange={upd('faqs', i, 'a')} />
              <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => setForm({ ...form, faqs: form.faqs.filter((_, j) => j !== i) })}><Icon.Trash size={15} /> Remove</button>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setForm({ ...form, faqs: [...form.faqs, { q: '', a: '' }] })}><Icon.Plus size={15} /> Add question</button>
        </div>
      </div>
    </form>
  )
}

function GeneralSettings() {
  const d = useData()
  const [pw, setPw] = useState('')
  const [backup, setBackup] = useState('')
  const [importText, setImportText] = useState('')
  const [msg, setMsg] = useState('')
  const json = () => JSON.stringify(d)
  const copy = async () => {
    const text = json()
    setBackup(text)
    try { await navigator.clipboard.writeText(text); notify('Backup copied. Paste it in a note or file to keep it safe.') }
    catch { notify('Select the text below and copy it.') }
  }
  const doImport = () => {
    try {
      const data = JSON.parse(importText)
      if (!Array.isArray(data.categories) || !Array.isArray(data.products) || !data.settings) throw new Error()
      save(data, 'Backup restored')
      setImportText('')
    } catch {
      setMsg('That text is not a KhaddarCity backup. Paste the whole backup exactly as copied.')
    }
  }
  return (
    <>
      <AdminHead title="Settings" sub="Password, backups and newsletter sign-ups." />
      <div className="editor-grid">
        <div className="panel">
          <span className="label">Admin password</span>
          <div className="link-item">
            <input id="gs-pw" type="text" placeholder="New password (at least 6 characters)" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button className="btn btn-sm btn-maroon" disabled={pw.length < 6} onClick={async () => {
              if (isRemote) { const m = await changeAdminPassword(pw); notify(m || 'Password changed') }
              else save((dd) => ({ ...dd, settings: { ...dd.settings, adminPassword: pw } }), 'Password changed')
              setPw('')
            }}>Change</button>
          </div>
          <span className="label">Newsletter sign-ups ({(d.subscribers || []).length})</span>
          <ul className="subs">
            {(d.subscribers || []).map((s, i) => <li key={i} className="selectable">{s.email}<small className="muted"> · {new Date(s.at).toLocaleDateString('en-PK')}</small></li>)}
            {!(d.subscribers || []).length && <li className="muted">No sign-ups yet.</li>}
          </ul>
        </div>
        <div className="panel">
          <span className="label">Backup</span>
          <p className="muted small">{isRemote ? 'Your store is saved online in Supabase. A backup copy is still a good idea now and then.' : 'Your store data is saved in this browser. Copy a backup now and then, and use it to move your products to a new computer.'}</p>
          <button className="btn btn-sm btn-outline" onClick={copy}>Copy backup</button>
          {backup && <textarea id="gs-backup" readOnly rows="4" value={backup} onFocus={(e) => e.target.select()} />}
          <span className="label">Restore from backup</span>
          <textarea id="gs-import" rows="4" placeholder="Paste a backup here" value={importText} onChange={(e) => { setImportText(e.target.value); setMsg('') }} />
          {msg && <span className="form-error">{msg}</span>}
          <button className="btn btn-sm btn-outline" disabled={!importText.trim()} onClick={doImport}>Restore</button>
          <span className="label">Start over</span>
          <p className="muted small">Puts back the sample categories and products. Your own products will be removed.</p>
          <ConfirmButton onConfirm={() => { resetAllData(); notify('Store reset to sample data') }} label="Reset to sample data" confirmLabel="Yes, reset everything" />
        </div>
      </div>
    </>
  )
}
