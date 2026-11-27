import { useEffect, useState } from 'react'
import { useData, useWish, categoryById, addToCart, toggleWish, formatPKR, productsInCategory } from '../store.js'
import { img } from '../seed.js'
import ProductCard from '../components/ProductCard.jsx'
import * as Icon from '../components/Icons.jsx'

export default function Product({ id }) {
  const d = useData()
  const wish = useWish()
  const p = d.products.find((x) => x.id === id)
  const [active, setActive] = useState(0)
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState('')
  useEffect(() => { setActive(0); setSize(''); setQty(1); setErr('') }, [id])

  if (!p) {
    return (
      <div className="page-pad wrap empty-page">
        <h1 className="h-xl">This piece is no longer available.</h1>
        <a href="#shop" className="btn btn-maroon">See all products</a>
      </div>
    )
  }
  const cat = categoryById(d, p.categoryId)
  const parent = cat?.parentId ? categoryById(d, cat.parentId) : null
  const sizes = (p.sizes || '').split(',').map((s) => s.trim()).filter(Boolean)
  const images = p.images?.length ? p.images : ['']
  const related = (cat ? productsInCategory(d, parent?.id || cat.id) : []).filter((x) => x.id !== p.id).slice(0, 4)
  const wished = wish.includes(p.id)

  const add = () => {
    if (sizes.length && !size) { setErr('Please choose a size first.'); return }
    addToCart(p.id, qty, size)
    window.dispatchEvent(new CustomEvent('kc:added', { detail: p.name + ' added to your bag' }))
  }
  const waText = encodeURIComponent(`Assalam o Alaikum! I'd like to order:\n${p.name}${size ? ' (Size ' + size + ')' : ''} x${qty}\n${formatPKR(p.price * qty)}`)

  return (
    <>
      <section className="page-pad">
        <div className="wrap">
          <nav className="crumbs dark" aria-label="Breadcrumb">
            <a href="#home">Home</a><span>/</span>
            {parent && <><a href={'#c-' + parent.slug}>{parent.name}</a><span>/</span></>}
            {cat && <><a href={'#c-' + cat.slug}>{cat.name}</a><span>/</span></>}
            <span>{p.name}</span>
          </nav>
          <div className="pdp">
            <div className="pdp-gallery">
              <div className="pdp-main"><img src={img(images[active])} alt={p.name} /></div>
              {images.length > 1 && (
                <div className="pdp-thumbs">
                  {images.map((src, i) => (
                    <button key={i} className={i === active ? 'on' : ''} onClick={() => setActive(i)} aria-label={'Show image ' + (i + 1)}>
                      <img src={img(src)} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="pdp-info">
              {cat && <span className="eyebrow-sm">{cat.name}</span>}
              <h1 className="h-xl">{p.name}</h1>
              <div className="pdp-price">
                {p.comparePrice > p.price && <s>{formatPKR(p.comparePrice)}</s>}
                <span>{formatPKR(p.price)}</span>
              </div>
              {p.bestseller && <span className="tag-gold inline">Bestseller</span>}
              <hr className="gold-rule" />
              {p.description && <p className="pdp-desc">{p.description}</p>}
              {sizes.length > 0 && (
                <div className="pdp-field">
                  <span className="label">Size {size && <strong>· {size}</strong>}</span>
                  <div className="size-row">
                    {sizes.map((s) => (
                      <button key={s} className={'size' + (size === s ? ' on' : '')} onClick={() => { setSize(s); setErr('') }}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
              <div className="pdp-field">
                <span className="label">Quantity</span>
                <div className="qty big">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Icon.Minus size={16} /></button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(qty + 1)} aria-label="Increase"><Icon.Plus size={16} /></button>
                </div>
              </div>
              {err && <p className="form-error">{err}</p>}
              {p.inStock ? (
                <div className="pdp-actions">
                  <button className="btn btn-maroon btn-block" onClick={add}>Add to bag</button>
                  <button className={'icon-btn square' + (wished ? ' on' : '')} onClick={() => toggleWish(p.id)} aria-label="Wishlist"><Icon.Heart /></button>
                </div>
              ) : (
                <button className="btn btn-block" disabled>Sold out</button>
              )}
              {d.settings.whatsapp && (
                <a className="btn btn-outline btn-block" href={`https://wa.me/${d.settings.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                  <Icon.Whatsapp size={18} /> Order on WhatsApp
                </a>
              )}
              <ul className="pdp-perks">
                <li><Icon.Truck size={18} /> Delivery across Pakistan in 48–72 hours</li>
                <li><Icon.Cash size={18} /> Cash on delivery available</li>
                <li><Icon.Return size={18} /> Easy 7-day exchange and returns</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <div className="section-head"><h2 className="h-lg">You may also like</h2></div>
            <div className="product-grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
    </>
  )
}
