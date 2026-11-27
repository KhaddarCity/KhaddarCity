import { useData, useWish } from '../store.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Wishlist() {
  const d = useData()
  const wish = useWish()
  const list = d.products.filter((p) => wish.includes(p.id))
  return (
    <section className="page-pad">
      <div className="wrap">
        <div className="section-head">
          <h1 className="h-xl">Your wishlist</h1>
        </div>
        {list.length === 0 ? (
          <div className="empty-page">
            <p className="muted">Tap the heart on any piece to save it here.</p>
            <a href="#shop" className="btn btn-maroon">Browse the collection</a>
          </div>
        ) : (
          <div className="product-grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </div>
    </section>
  )
}
