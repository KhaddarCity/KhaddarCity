import { useMemo, useState } from 'react'
import { useData, categoryBySlug, childrenOf, categoryById, productsInCategory, topCategories } from '../store.js'
import { img } from '../seed.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Category({ slug }) {
  const d = useData()
  const [sort, setSort] = useState('featured')
  const all = slug === 'all'
  const cat = all ? null : categoryBySlug(d, slug)
  const parent = cat?.parentId ? categoryById(d, cat.parentId) : null
  // chips: sub-categories of this category, or siblings if this is a sub-category
  const chipsOwner = parent || cat
  const chips = all ? topCategories(d) : chipsOwner ? childrenOf(d, chipsOwner.id) : []

  const products = useMemo(() => {
    let list = all ? [...d.products] : cat ? productsInCategory(d, cat.id) : []
    if (sort === 'low') list.sort((a, b) => a.price - b.price)
    else if (sort === 'high') list.sort((a, b) => b.price - a.price)
    else if (sort === 'new') list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    else list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller))
    return list
  }, [d, cat, all, sort])

  if (!all && !cat) {
    return (
      <div className="page-pad wrap empty-page">
        <h1 className="h-xl">This collection isn't here.</h1>
        <p className="muted">It may have been renamed or removed.</p>
        <a href="#shop" className="btn btn-maroon">See all products</a>
      </div>
    )
  }
  const title = all ? 'All Products' : cat.name
  const banner = all ? 'asset:fabricStackWide' : cat.image || parent?.image
  return (
    <>
      <section className="cat-banner">
        {banner && <img src={img(banner)} alt="" />}
        <div className="cat-shade" />
        <div className="wrap cat-banner-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#home">Home</a><span>/</span>
            {parent && <><a href={'#c-' + parent.slug}>{parent.name}</a><span>/</span></>}
            <span>{title}</span>
          </nav>
          {!all && cat.eyebrow && <span className="eyebrow-sm light">{cat.eyebrow}</span>}
          <h1 className="h-xxl light">{title}</h1>
          {!all && cat.tagline && <p>{cat.tagline}</p>}
        </div>
      </section>
      <section className="section-tight">
        <div className="wrap">
          <div className="cat-tools">
            <div className="chips">
              {chipsOwner && !all && (
                <a href={'#c-' + chipsOwner.slug} className={'chip' + (cat.id === chipsOwner.id ? ' on' : '')}>All {chipsOwner.name}</a>
              )}
              {all && <span className="chip on">All</span>}
              {chips.map((c) => (
                <a key={c.id} href={'#c-' + c.slug} className={'chip' + (cat?.id === c.id ? ' on' : '')}>{c.name}</a>
              ))}
            </div>
            <div className="sort">
              <span className="muted small">{products.length} {products.length === 1 ? 'piece' : 'pieces'}</span>
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </div>
          </div>
          {products.length === 0 ? (
            <div className="empty-page">
              <p className="muted">New pieces for {title} are on the loom. Check back soon.</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
