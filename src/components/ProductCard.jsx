import { addToCart, formatPKR, productImage, toggleWish, useWish, categoryById, useData } from '../store.js'
import { img } from '../seed.js'
import * as Icon from './Icons.jsx'

export default function ProductCard({ p }) {
  const d = useData()
  const wish = useWish()
  const cat = categoryById(d, p.categoryId)
  const parent = cat?.parentId ? categoryById(d, cat.parentId) : null
  const label = parent ? parent.name : cat?.name
  const second = p.images?.[1]
  const wished = wish.includes(p.id)
  const quickAdd = (e) => {
    e.preventDefault()
    if (p.sizes && p.sizes.trim()) {
      location.hash = 'p-' + p.id
      return
    }
    addToCart(p.id, 1)
    window.dispatchEvent(new CustomEvent('kc:added', { detail: p.name + ' added to your bag' }))
  }
  return (
    <a className="product-card" href={'#p-' + p.id}>
      <div className="pc-media">
        <img src={img(productImage(p))} alt={p.name} loading="lazy" />
        {second && <img className="pc-alt" src={img(second)} alt="" loading="lazy" />}
        <div className="pc-tags">
          {p.bestseller && <span className="tag-gold">Bestseller</span>}
          {p.comparePrice > p.price && <span className="tag-maroon">Sale</span>}
          {!p.inStock && <span className="tag-dark">Sold out</span>}
        </div>
        <button className={'pc-wish' + (wished ? ' on' : '')} onClick={(e) => { e.preventDefault(); toggleWish(p.id) }} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
          <Icon.Heart size={18} />
        </button>
        {p.inStock && (
          <button className="pc-quick" onClick={quickAdd}>{p.sizes && p.sizes.trim() ? 'Choose size' : 'Add to bag'}</button>
        )}
      </div>
      <div className="pc-meta">
        <span className="eyebrow-sm">{label}</span>
        <span className="pc-price">
          {p.comparePrice > p.price && <s>{formatPKR(p.comparePrice)}</s>}
          {formatPKR(p.price)}
        </span>
      </div>
      <h3 className="pc-name">{p.name}</h3>
    </a>
  )
}
