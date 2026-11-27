// Starting data for a fresh store. Everything here can be changed
// from the Admin panel; these are sample products to show the layout.
import hero from './assets/img/hero.jpg'
import womanPortrait from './assets/img/woman-portrait.jpg'
import womanMaroon from './assets/img/woman-maroon.jpg'
import manKurta from './assets/img/man-kurta.jpg'
import fabricStack from './assets/img/fabric-stack.jpg'
import fabricStackWide from './assets/img/fabric-stack-wide.jpg'
import winterShawl from './assets/img/winter-shawl.jpg'
import kurtaCream from './assets/img/kurta-cream.jpg'
import kurtaTall from './assets/img/kurta-tall.jpg'
import dressMaroon from './assets/img/dress-maroon.jpg'
import dressMaroonTall from './assets/img/dress-maroon-tall.jpg'
import rustFabric from './assets/img/rust-fabric.jpg'
import greyShawl from './assets/img/grey-shawl.jpg'
import weaver from './assets/img/weaver.jpg'
import texCream from './assets/img/tex-cream.jpg'
import texPink from './assets/img/tex-pink.jpg'
import texRed from './assets/img/tex-red.jpg'

// Built-in pictures are saved as "asset:name" so they don't fill up storage.
export const ASSETS = {
  hero, womanPortrait, womanMaroon, manKurta, fabricStack, fabricStackWide, winterShawl,
  kurtaCream, kurtaTall, dressMaroon, dressMaroonTall, rustFabric, greyShawl, weaver,
  texCream, texPink, texRed,
}
export const img = (src) => {
  if (!src) return ''
  if (src.startsWith('asset:')) return ASSETS[src.slice(6)] || ''
  return src
}

export function seedData() {
  const categories = [
    { id: 'cat_men', name: 'Men', slug: 'men', parentId: null, order: 2, image: 'asset:manKurta', eyebrow: 'Timeless', tagline: 'Kurta shalwar and suits in honest, breathable khaddar.', showInMenu: true },
    { id: 'cat_women', name: 'Women', slug: 'women', parentId: null, order: 1, image: 'asset:womanPortrait', eyebrow: 'Signature', tagline: 'Pret and shaadi wear, woven in Kamalia.', showInMenu: true },
    { id: 'cat_pret', name: 'Women Pret', slug: 'women-pret', parentId: 'cat_women', order: 1, image: 'asset:dressMaroonTall', eyebrow: 'Ready to wear', tagline: 'Stitched khaddar shirts and suits for every day.', showInMenu: true },
    { id: 'cat_shaadi', name: 'Shaadi Collection', slug: 'shaadi-collection', parentId: 'cat_women', order: 2, image: 'asset:womanMaroon', eyebrow: 'Festive', tagline: 'Embroidered khaddar for mehndi, baraat and everything between.', showInMenu: true },
    { id: 'cat_unstitched', name: 'Unstitched', slug: 'unstitched', parentId: null, order: 3, image: 'asset:fabricStackWide', eyebrow: 'By the metre', tagline: 'Pure Kamalia khaddar, ready for your own tailor.', showInMenu: true },
    { id: 'cat_winter', name: 'Winter Collection', slug: 'winter-collection', parentId: null, order: 4, image: 'asset:winterShawl', eyebrow: 'Season 2026', tagline: 'Heavier weaves and deeper tones, made for the cold months in the North.', showInMenu: true },
    { id: 'cat_acc', name: 'Accessories', slug: 'accessories', parentId: null, order: 5, image: 'asset:texRed', eyebrow: 'Finishing touches', tagline: 'Shawls, mufflers and dupattas to complete the look.', showInMenu: true },
  ]
  const P = (id, name, categoryId, price, images, extra = {}) => ({
    id, name, categoryId, price, comparePrice: 0, images, inStock: true, bestseller: false,
    sizes: '', description: '', createdAt: Date.now(), ...extra,
  })
  const products = [
    P('p1', 'Karim Cotton Kurta', 'cat_men', 4850, ['asset:kurtaTall', 'asset:kurtaCream'], { bestseller: true, sizes: 'S, M, L, XL', description: 'A clean ivory kurta in soft, light Kamalia khaddar. Band collar, side pockets, and a relaxed straight cut that works from Friday prayers to evening chai.' }),
    P('p2', 'Sultan Khaddar Kurta Shalwar', 'cat_men', 6200, ['asset:manKurta'], { comparePrice: 6900, sizes: 'S, M, L, XL', description: 'Two-piece kurta shalwar in warm sand khaddar with a hidden placket and fine topstitching.' }),
    P('p3', 'Zara Embroidered Shirt', 'cat_pret', 8900, ['asset:dressMaroonTall', 'asset:dressMaroon'], { bestseller: true, sizes: 'XS, S, M, L', description: 'Deep maroon khaddar shirt with tonal neckline and sleeve embroidery. Pairs with ivory trousers or a matching shalwar.' }),
    P('p4', 'Mehr Festive 3-Piece', 'cat_shaadi', 14500, ['asset:womanMaroon', 'asset:womanPortrait'], { sizes: 'S, M, L', description: 'Shirt, trouser and dupatta in rich maroon khaddar with hand-finished embroidery at the neck and cuffs. Made for winter weddings.' }),
    P('p5', 'Noor Bridal Khaddar Suit', 'cat_shaadi', 18900, ['asset:womanPortrait', 'asset:womanMaroon'], { comparePrice: 21000, sizes: 'S, M, L', description: 'Our heaviest festive suit, with dense embroidery panels on a fine-count khaddar base.' }),
    P('p6', 'Rust Unstitched (2.5m)', 'cat_unstitched', 3200, ['asset:rustFabric'], { bestseller: true, description: '2.5 metres of rust khaddar, enough for a full shirt. Pre-washed to limit shrinkage.' }),
    P('p7', 'Rang Bundle: 4 Unstitched Pieces', 'cat_unstitched', 11500, ['asset:fabricStack', 'asset:fabricStackWide'], { description: 'Four 2.5m pieces in our seasonal colours: rust, maroon, mustard and natural.' }),
    P('p8', 'Charcoal Winter Shawl', 'cat_winter', 6500, ['asset:greyShawl'], { description: 'Thick handloom shawl in charcoal khaddar with twisted fringe ends.' }),
    P('p9', 'Plum Check Shawl', 'cat_winter', 7200, ['asset:winterShawl'], { bestseller: true, description: 'Plum and slate checks, woven heavy for the coldest evenings.' }),
    P('p10', 'Handwoven Khaddar Muffler', 'cat_acc', 2400, ['asset:texRed'], { description: 'A narrow muffler in bright red khaddar. Soft enough for all-day wear.' }),
    P('p11', 'Phulkari Edge Dupatta', 'cat_acc', 3600, ['asset:texPink'], { description: 'Lightweight fuchsia khaddar dupatta with a finished edge.' }),
  ]
  const settings = {
    announcement: 'Free delivery across Pakistan on orders over PKR 7,000',
    heroEyebrow: 'Authentic Kamalia Khaddar',
    heroTitle: 'Woven in Tradition. Tailored for Today.',
    heroSubtitle: "Discover Pakistan's finest khaddar, handcrafted in Kamalia and designed for the modern wardrobe.",
    heroImage: 'asset:hero',
    whatsapp: '923001234567',
    email: 'hello@khaddarcity.pk',
    phone: '+92 300 1234567',
    address: 'Kamalia, Punjab · Delivering nationwide',
    instagram: '#',
    instagramHandle: '@khaddarcity',
    facebook: '#',
    tiktok: '#',
    youtube: '',
    footerSupport: [
      { label: 'Contact', url: '#contact' },
      { label: 'FAQ', url: '#faq' },
      { label: 'Returns & Exchange', url: '#' },
      { label: 'Shipping', url: '#' },
      { label: 'Size Guide', url: '#' },
    ],
    footerLegal: [
      { label: 'Privacy Policy', url: '#' },
      { label: 'Terms', url: '#' },
    ],
    testimonialsAreSamples: true,
    testimonials: [
      { name: 'Ayesha', city: 'Lahore', rating: 5, quote: 'The fabric quality is unmatched. Finally a brand that understands real khaddar.' },
      { name: 'Bilal', city: 'Islamabad', rating: 5, quote: 'Cut, weight, drape, everything about my kurta says heritage. My father approved, which never happens.' },
      { name: 'Nadia', city: 'Karachi', rating: 5, quote: "I've bought unstitched from ten places. KhaddarCity is the only one I've come back to three times." },
    ],
    faqs: [
      { q: 'Is the khaddar 100% authentic Kamalia fabric?', a: 'Yes. Every piece is sourced directly from our partner handloom weavers in Kamalia, Punjab. We do not blend synthetic yarn into our khaddar.' },
      { q: 'What is your delivery timeframe?', a: 'Orders are delivered across Pakistan in 48 to 72 hours for major cities, and 3 to 5 working days for other areas.' },
      { q: 'Do you offer cash on delivery?', a: 'Yes, cash on delivery is available nationwide. You can also pay by bank transfer, JazzCash or Easypaisa.' },
      { q: 'What is your return and exchange policy?', a: 'You can exchange or return unworn items with tags within 7 days of delivery. Message us on WhatsApp to start a return.' },
      { q: 'How do I care for khaddar fabric?', a: 'Wash in cold water with mild detergent, dry in shade and iron on medium heat while slightly damp. Khaddar softens beautifully with every wash.' },
    ],
    bankName: '',
    accountTitle: '',
    accountNumber: '',
    iban: '',
    walletNumber: '',
    walletName: '',
    deliveryFee: 250,
    freeDeliveryOver: 7000,
    adminPassword: 'khaddar123',
  }
  return { categories, products, settings, orders: [], subscribers: [] }
}
