import { useState } from 'react'
import { useData, topCategories, productsInCategory, dataStore } from '../store.js'
import { img } from '../seed.js'
import ProductCard from '../components/ProductCard.jsx'
import * as Icon from '../components/Icons.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Collections />
      <BestSellers />
      <ShopByCategory />
      <WhyUs />
      <Story />
      <FabricQuality />
      <Delivery />
      <Testimonials />
      <Gallery />
      <Newsletter />
      <FAQ />
    </>
  )
}

const Eyebrow = ({ children, light }) => <div className={'eyebrow' + (light ? ' light' : '')}><span className="rule" />{children}</div>

function Hero() {
  const { settings: s } = useData()
  return (
    <section className="hero">
      <img className="hero-img" src={img(s.heroImage)} alt="Maroon handloom khaddar beside a wooden loom" />
      <div className="hero-shade" />
      <div className="wrap hero-inner">
        <Eyebrow light>{s.heroEyebrow}</Eyebrow>
        <h1 className="hero-title">{s.heroTitle}</h1>
        <p className="hero-sub">{s.heroSubtitle}</p>
        <div className="hero-ctas">
          <a href="#shop" className="btn btn-ivory">Explore Collection <Icon.Arrow size={16} /></a>
          <a href="#story" className="btn btn-ghost-light">Our Heritage</a>
        </div>
      </div>
      <div className="trust-strip">
        <div className="wrap trust-row">
          <span>Nationwide Delivery</span>
          <span>100% Authentic Khaddar</span>
          <span>Easy 7-Day Returns</span>
        </div>
      </div>
    </section>
  )
}

function CollectionCard({ c, variant }) {
  return (
    <a href={'#c-' + c.slug} className={'col-card ' + variant}>
      <img src={img(c.image)} alt="" loading="lazy" />
      <div className="col-shade" />
      <div className="col-text">
        {c.eyebrow && <span className="eyebrow-sm light">{c.eyebrow}</span>}
        <h3>{c.name}</h3>
        <span className="col-link">Shop Collection <Icon.Arrow size={14} /></span>
      </div>
    </a>
  )
}

function Collections() {
  const d = useData()
  const cats = topCategories(d).filter((c) => c.showInMenu !== false)
  const [a, b, c, wide, ...rest] = cats
  return (
    <section className="section" id="collections">
      <div className="wrap">
        <div className="section-head split reveal">
          <div>
            <Eyebrow>The Collections</Eyebrow>
            <h2 className="h-xl">Curated for every season,<br />styled for a lifetime.</h2>
          </div>
          <a href="#shop" className="link-caps">View all collections</a>
        </div>
        <div className="col-grid reveal">
          {a && <CollectionCard c={a} variant="tall" />}
          {b && <CollectionCard c={b} variant="std" />}
          {c && <CollectionCard c={c} variant="std" />}
        </div>
        {wide && (
          <a href={'#c-' + wide.slug} className="col-wide reveal">
            <div className="col-wide-img"><img src={img(wide.image)} alt="" loading="lazy" /></div>
            <div className="col-wide-text">
              {wide.eyebrow && <span className="eyebrow-sm">{wide.eyebrow}</span>}
              <h3 className="h-lg">{wide.name}</h3>
              {wide.tagline && <p>{wide.tagline}</p>}
              <span className="link-caps">Shop {wide.name} <Icon.Arrow size={14} /></span>
            </div>
          </a>
        )}
        {rest.length > 0 && (
          <div className="col-rest reveal">
            {rest.map((r) => <CollectionCard key={r.id} c={r} variant="short" />)}
          </div>
        )}
      </div>
    </section>
  )
}

function BestSellers() {
  const d = useData()
  let list = d.products.filter((p) => p.bestseller)
  if (list.length < 4) list = [...list, ...d.products.filter((p) => !p.bestseller)].slice(0, 4)
  list = list.slice(0, 8)
  return (
    <section className="section tint" id="bestsellers">
      <div className="wrap">
        <div className="section-head split reveal">
          <div>
            <Eyebrow>Bestsellers</Eyebrow>
            <h2 className="h-xl">Loved by our customers.</h2>
          </div>
          <a href="#shop" className="link-caps">Shop all</a>
        </div>
        <div className="product-grid reveal">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>
    </section>
  )
}

function ShopByCategory() {
  const d = useData()
  const cats = topCategories(d).filter((c) => productsInCategory(d, c.id).length > 0)
  const [active, setActive] = useState(null)
  const current = cats.find((c) => c.id === active) || cats[0]
  if (!current) return null
  const list = productsInCategory(d, current.id).slice(0, 8)
  return (
    <section className="section" id="shop-by-category">
      <div className="wrap">
        <div className="section-head reveal">
          <Eyebrow>Shop by category</Eyebrow>
          <h2 className="h-xl">Find your khaddar.</h2>
        </div>
        <div className="tabs reveal" role="tablist">
          {cats.map((c) => (
            <button key={c.id} role="tab" aria-selected={c.id === current.id} className={'tab' + (c.id === current.id ? ' on' : '')} onClick={() => setActive(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="product-grid">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="center-row">
          <a href={'#c-' + current.slug} className="btn btn-outline">View all {current.name} <Icon.Arrow size={16} /></a>
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  const items = [
    [Icon.Loom, 'Authentic Kamalia Khaddar', 'Sourced directly from master weavers in Kamalia, Punjab. Never blended with synthetic yarn.'],
    [Icon.Shield, 'Premium Fabric Quality', 'Every yard is inspected for weave density, colour and finish before it is cut or shipped.'],
    [Icon.Truck, 'Nationwide Delivery', 'Delivered to your door anywhere in Pakistan, usually within 48 to 72 hours.'],
    [Icon.Return, 'Easy 7-Day Returns', 'Not the right fit or shade? Exchange or return within 7 days, no hard questions.'],
  ]
  return (
    <section className="section">
      <div className="wrap why">
        <div className="why-head reveal">
          <Eyebrow>Why KhaddarCity</Eyebrow>
          <h2 className="h-xl">A quiet promise, held in every thread.</h2>
          <p className="lead">We work with the same weaving families season after season. That continuity is what keeps the fabric honest.</p>
        </div>
        <div className="why-grid reveal">
          {items.map(([Ico, t, body]) => (
            <div key={t} className="why-item">
              <Ico size={28} className="gold" />
              <h3>{t}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Story() {
  return (
    <section className="story" id="story">
      <div className="wrap story-grid">
        <figure className="story-img reveal">
          <img src={img('asset:weaver')} alt="A master weaver working a wooden handloom in Kamalia" loading="lazy" />
          <figcaption>Handwoven by artisans of Kamalia, Punjab.</figcaption>
        </figure>
        <div className="story-text reveal">
          <Eyebrow light>Our Story</Eyebrow>
          <h2 className="h-xl light">The story of <em>Kamalia</em> khaddar.</h2>
          <p>In the heart of Punjab, the town of Kamalia has woven khaddar for generations, a craft passed from hand to hand, loom to loom.</p>
          <p>At KhaddarCity, we partner directly with these master weavers to bring you fabric that carries not just texture, but history. Every thread tells a story of heritage, patience, and pride.</p>
          <a href="#shop" className="btn btn-gold">Shop the craft <Icon.Arrow size={16} /></a>
        </div>
      </div>
    </section>
  )
}

function FabricQuality() {
  const items = [
    ['asset:texCream', 'Breathable Weave', 'An open handloom weave that stays cool through Karachi summers and warm on Islamabad evenings.'],
    ['asset:texPink', 'Colorfast Dyes', 'Reactive dyes and small-batch colour runs give richer tones that hold their depth wash after wash.'],
    ['asset:texRed', 'Durable Craftsmanship', 'Dense yarn count and hand-finished edges. A garment that softens with time and never wears thin.'],
  ]
  return (
    <section className="section" id="quality">
      <div className="wrap">
        <div className="section-head reveal">
          <Eyebrow>Premium Fabric</Eyebrow>
          <h2 className="h-xl">Quality you can feel between<br />your fingertips.</h2>
        </div>
        <div className="quality-grid">
          {items.map(([src, t, body]) => (
            <div key={t} className="quality-item reveal">
              <div className="quality-img"><img src={img(src)} alt={t + ' fabric close-up'} loading="lazy" /></div>
              <h3 className="h-md">{t}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Delivery() {
  const items = [
    [Icon.Cash, 'Cash on Delivery'],
    [Icon.Card, 'Card Payments'],
    [Icon.Bank, 'Bank Transfer'],
    [Icon.Pin, 'Pakistan-wide', '48–72 hrs'],
    [Icon.Track, 'Easy Tracking'],
  ]
  return (
    <section className="delivery">
      <div className="wrap delivery-row">
        {items.map(([Ico, t, sub]) => (
          <div key={t} className="delivery-item">
            <Ico size={24} />
            <span>{t}</span>
            {sub && <small>{sub}</small>}
          </div>
        ))}
      </div>
    </section>
  )
}

function Testimonials() {
  const { settings: s } = useData()
  const list = s.testimonials || []
  if (!list.length) return null
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head center reveal">
          <Eyebrow>Kind words</Eyebrow>
          <h2 className="h-xl">From wardrobes across Pakistan.</h2>
        </div>
        <div className="testi-grid reveal">
          {list.map((t, i) => (
            <figure key={i} className="testi">
              <div className="stars" aria-label={`${t.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => <Icon.Star key={n} filled={n <= t.rating} />)}
              </div>
              <blockquote>"{t.quote}"</blockquote>
              <figcaption>
                <span className="avatar">{(t.name || '?')[0]}</span>
                <span><strong>{t.name}</strong><small>{t.city}</small></span>
              </figcaption>
            </figure>
          ))}
        </div>
        {s.testimonialsAreSamples && <p className="sample-note">Sample reviews. Replace them with real customer reviews from Admin → Content.</p>}
      </div>
    </section>
  )
}

function Gallery() {
  const { settings: s } = useData()
  const pics = ['womanMaroon', 'manKurta', 'dressMaroon', 'texPink', 'winterShawl', 'kurtaCream', 'texRed', 'fabricStack']
  return (
    <section className="section" id="gallery">
      <div className="wrap">
        <div className="section-head split reveal">
          <div>
            <Eyebrow>Styled by you</Eyebrow>
            <h2 className="h-xl">#KhaddarCity</h2>
          </div>
          <a href={s.instagram || '#'} target={s.instagram?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="link-caps"><Icon.Instagram size={16} /> {s.instagramHandle}</a>
        </div>
        <div className="gallery-grid reveal">
          {pics.map((k) => (
            <a key={k} href={s.instagram || '#'} target={s.instagram?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="gallery-item">
              <img src={img('asset:' + k)} alt="" loading="lazy" />
              <span className="gallery-over"><Icon.Instagram size={22} />{s.instagramHandle}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return
    dataStore.set((d) => ({ ...d, subscribers: [...(d.subscribers || []), { email, at: Date.now() }] }))
    setDone(true)
    setEmail('')
  }
  return (
    <section className="newsletter" id="newsletter">
      <div className="wrap news-row">
        <div>
          <Eyebrow light>Newsletter</Eyebrow>
          <h2 className="h-xl light">Be the first to know.</h2>
          <p>Get early access to new collections and exclusive offers.</p>
        </div>
        {done ? (
          <p className="news-done">Thank you. You're on the list.</p>
        ) : (
          <form className="news-form" onSubmit={submit}>
            <label htmlFor="news-email" className="sr-only">Email address</label>
            <input id="news-email" type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-gold" type="submit">Subscribe <Icon.Arrow size={16} /></button>
          </form>
        )}
      </div>
    </section>
  )
}

function FAQ() {
  const { settings: s } = useData()
  const [open, setOpen] = useState(0)
  const faqs = s.faqs || []
  return (
    <section className="section" id="faq">
      <div className="wrap faq">
        <div className="faq-head reveal">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="h-xl">Frequently<br />asked.</h2>
          <p className="muted">Still curious? Write to us at <span className="selectable">{s.email}</span></p>
        </div>
        <div className="faq-list reveal">
          {faqs.map((f, i) => (
            <div key={i} className={'faq-item' + (open === i ? ' open' : '')}>
              <button id={'faq-q-' + i} aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f.q}</span>
                {open === i ? <Icon.Minus size={18} /> : <Icon.Plus size={18} />}
              </button>
              <div className="faq-a" hidden={open !== i}><p>{f.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
