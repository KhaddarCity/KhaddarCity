import { useEffect, useMemo, useState } from 'react'
import { loadRemote, useData, useCart, useWish, topCategories, childrenOf, formatPKR, setCartQty, productImage } from './store.js'
import { img } from './seed.js'
import * as Icon from './components/Icons.jsx'
import Home from './pages/Home.jsx'
import Category from './pages/Category.jsx'
import Product from './pages/Product.jsx'
import Checkout from './pages/Checkout.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Admin from './pages/Admin.jsx'
import Footer from './components/Footer.jsx'
import { useReveal } from './components/useReveal.js'

// Simple hash router: #c-men, #p-p1, #checkout, #admin, #story ...
const HOME_SECTIONS = ['collections', 'bestsellers', 'story', 'quality', 'contact', 'faq', 'newsletter', 'gallery']
function parseHash() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''))
  if (!h || h === 'home') return { page: 'home' }
  if (HOME_SECTIONS.includes(h)) return { page: 'home', section: h }
  if (h === 'shop') return { page: 'category', slug: 'all' }
  if (h.startsWith('c-')) return { page: 'category', slug: h.slice(2) }
  if (h.startsWith('p-')) return { page: 'product', id: h.slice(2) }
  if (['checkout', 'wishlist', 'admin'].includes(h)) return { page: h }
  return { page: 'home' }
}

export function go(hash) {
  if (location.hash === '#' + hash) window.dispatchEvent(new HashChangeEvent('hashchange'))
  else location.hash = hash
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const onHash = () => {
      const r = parseHash()
      setRoute(r)
      setCartOpen(false)
      setSearchOpen(false)
      if (r.section) {
        requestAnimationFrame(() => document.getElementById(r.section)?.scrollIntoView({ behavior: 'smooth' }))
      } else {
        window.scrollTo({ top: 0 })
      }
    }
    window.addEventListener('hashchange', onHash)
    if (route.section) setTimeout(() => document.getElementById(route.section)?.scrollIntoView(), 50)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onAdd = (e) => {
      setToast(e.detail || 'Added to your bag')
      setCartOpen(true)
    }
    const onToast = (e) => setToast(e.detail)
    window.addEventListener('kc:added', onAdd)
    window.addEventListener('kc:toast', onToast)
    return () => {
      window.removeEventListener('kc:added', onAdd)
      window.removeEventListener('kc:toast', onToast)
    }
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => { loadRemote() }, [])

  useReveal(route)

  const toastEl = <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">{toast}</div>
  if (route.page === 'admin') return <><Admin />{toastEl}</>

  let page
  if (route.page === 'category') page = <Category slug={route.slug} />
  else if (route.page === 'product') page = <Product id={route.id} />
  else if (route.page === 'checkout') page = <Checkout />
  else if (route.page === 'wishlist') page = <Wishlist />
  else page = <Home />

  return (
    <>
      <Header overHero={route.page === 'home'} onCart={() => setCartOpen(true)} onSearch={() => setSearchOpen(true)} />
      <main>{page}</main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      {toastEl}
    </>
  )
}

function Header({ overHero, onCart, onSearch }) {
  const d = useData()
  const cart = useCart()
  const wish = useWish()
  const [scrolled, setScrolled] = useState(false)
  const [drawer, setDrawer] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const close = () => setDrawer(false)
    window.addEventListener('hashchange', close)
    return () => window.removeEventListener('hashchange', close)
  }, [])
  const cats = topCategories(d).filter((c) => c.showInMenu !== false)
  const count = cart.reduce((s, l) => s + l.qty, 0)
  const solid = !overHero || scrolled

  return (
    <>
      {d.settings.announcement && <div className="announce">{d.settings.announcement}</div>}
      <header className={'site-header' + (solid ? ' solid' : '')}>
        <div className="wrap header-row">
          <a href="#home" className="wordmark" aria-label="KhaddarCity home">Khaddar<span>City</span></a>
          <nav className="main-nav" aria-label="Main">
            {cats.map((c) => {
              const kids = childrenOf(d, c.id).filter((k) => k.showInMenu !== false)
              return (
                <div className="nav-item" key={c.id}>
                  <a href={'#c-' + c.slug} className="nav-link">{c.name}{kids.length > 0 && <Icon.ChevronDown size={14} />}</a>
                  {kids.length > 0 && (
                    <div className="nav-drop">
                      <a href={'#c-' + c.slug}>All {c.name}</a>
                      {kids.map((k) => <a key={k.id} href={'#c-' + k.slug}>{k.name}</a>)}
                    </div>
                  )}
                </div>
              )
            })}
            <div className="nav-item"><a href="#story" className="nav-link">Our Story</a></div>
            <div className="nav-item"><a href="#contact" className="nav-link">Contact</a></div>
          </nav>
          <div className="header-actions">
            <button className="icon-btn" onClick={onSearch} aria-label="Search"><Icon.Search /></button>
            <a className="icon-btn hide-sm" href="#wishlist" aria-label="Wishlist"><Icon.Heart />{wish.length > 0 && <span className="badge">{wish.length}</span>}</a>
            <button className="icon-btn" onClick={onCart} aria-label="Shopping bag"><Icon.Bag />{count > 0 && <span className="badge">{count}</span>}</button>
            <a href="#shop" className="btn btn-maroon btn-sm hide-sm">Shop Now</a>
            <button className="icon-btn burger" onClick={() => setDrawer(true)} aria-label="Open menu"><Icon.Menu size={24} /></button>
          </div>
        </div>
      </header>
      <div className={'drawer-scrim' + (drawer ? ' open' : '')} onClick={() => setDrawer(false)} />
      <aside className={'nav-drawer' + (drawer ? ' open' : '')} aria-hidden={!drawer}>
        <div className="drawer-head">
          <span className="wordmark">Khaddar<span>City</span></span>
          <button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close menu"><Icon.Close /></button>
        </div>
        <nav className="drawer-nav">
          {cats.map((c) => (
            <div key={c.id} className="drawer-group">
              <a href={'#c-' + c.slug} className="drawer-link">{c.name}</a>
              {childrenOf(d, c.id).filter((k) => k.showInMenu !== false).map((k) => (
                <a key={k.id} href={'#c-' + k.slug} className="drawer-sub">{k.name}</a>
              ))}
            </div>
          ))}
          <a href="#story" className="drawer-link">Our Story</a>
          <a href="#contact" className="drawer-link">Contact</a>
          <a href="#wishlist" className="drawer-link">Wishlist {wish.length > 0 && `(${wish.length})`}</a>
        </nav>
        <a href="#shop" className="btn btn-maroon drawer-cta">Shop Now</a>
      </aside>
    </>
  )
}

function CartDrawer({ open, onClose }) {
  const d = useData()
  const cart = useCart()
  const lines = cart.map((l, i) => ({ ...l, i, p: d.products.find((p) => p.id === l.productId) })).filter((l) => l.p)
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0)
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  return (
    <>
      <div className={'drawer-scrim' + (open ? ' open' : '')} onClick={onClose} />
      <aside className={'cart-drawer' + (open ? ' open' : '')} aria-hidden={!open} aria-label="Shopping bag">
        <div className="drawer-head">
          <h2 className="h-sm">Your bag</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close bag"><Icon.Close /></button>
        </div>
        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Your bag is empty.</p>
            <a href="#shop" className="link-gold" onClick={onClose}>Browse the collection</a>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {lines.map((l) => (
                <li key={l.i} className="cart-line">
                  <a href={'#p-' + l.p.id} onClick={onClose}><img src={img(productImage(l.p))} alt="" /></a>
                  <div className="cart-line-info">
                    <a href={'#p-' + l.p.id} onClick={onClose} className="cart-line-name">{l.p.name}</a>
                    {l.option && <span className="muted small">Size: {l.option}</span>}
                    <div className="qty">
                      <button onClick={() => setCartQty(l.i, l.qty - 1)} aria-label="Decrease"><Icon.Minus size={14} /></button>
                      <span>{l.qty}</span>
                      <button onClick={() => setCartQty(l.i, l.qty + 1)} aria-label="Increase"><Icon.Plus size={14} /></button>
                    </div>
                  </div>
                  <div className="cart-line-price">{formatPKR(l.p.price * l.qty)}</div>
                </li>
              ))}
            </ul>
            <div className="cart-foot">
              <div className="row-between"><span>Subtotal</span><strong>{formatPKR(subtotal)}</strong></div>
              <p className="muted small">Delivery is calculated at checkout. Cash on delivery available.</p>
              <a href="#checkout" className="btn btn-maroon btn-block" onClick={onClose}>Checkout</a>
            </div>
          </>
        )}
      </aside>
    </>
  )
}

function SearchOverlay({ onClose }) {
  const d = useData()
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    return d.products.filter((p) => (p.name + ' ' + p.description).toLowerCase().includes(s)).slice(0, 8)
  }, [q, d.products])
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-bar">
          <Icon.Search />
          <input id="site-search" autoFocus placeholder="Search kurta, shawl, unstitched..." value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="icon-btn" onClick={onClose} aria-label="Close search"><Icon.Close /></button>
        </div>
        {q && (
          <ul className="search-results">
            {results.length === 0 && <li className="muted">Nothing found for "{q}".</li>}
            {results.map((p) => (
              <li key={p.id}>
                <a href={'#p-' + p.id} onClick={onClose}>
                  <img src={img(productImage(p))} alt="" />
                  <span>{p.name}</span>
                  <span className="price">{formatPKR(p.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
