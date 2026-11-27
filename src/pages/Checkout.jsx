import { useState } from 'react'
import { useData, useCart, dataStore, clearCart, formatPKR, productImage, uid } from '../store.js'
import { img } from '../seed.js'
import * as Icon from '../components/Icons.jsx'

// Payment details shown to the customer for Bank Transfer / JazzCash / Easypaisa (set in Admin → Payments)
export function paymentLines(s, method) {
  if (method === 'Bank Transfer') {
    return [
      ['Bank', s.bankName], ['Account title', s.accountTitle], ['Account number', s.accountNumber], ['IBAN', s.iban],
    ].filter(([, v]) => v)
  }
  if (method === 'JazzCash / Easypaisa') {
    return [['Number', s.walletNumber], ['Account name', s.walletName]].filter(([, v]) => v)
  }
  return []
}

function PaymentBox({ lines, amount, orderId }) {
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); window.dispatchEvent(new CustomEvent('kc:toast', { detail: 'Copied' })) } catch {}
  }
  return (
    <div className="pay-box">
      <span className="label">Send {formatPKR(amount)} to</span>
      <dl>
        {lines.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd><span className="selectable">{v}</span><button type="button" onClick={() => copy(v)}>Copy</button></dd>
          </div>
        ))}
      </dl>
      <p className="small muted">{orderId ? `Write ${orderId} in the payment note, then` : 'After paying,'} send the payment screenshot on WhatsApp. We dispatch once payment is confirmed.</p>
    </div>
  )
}

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Kamalia', 'Other']

export default function Checkout() {
  const d = useData()
  const cart = useCart()
  const s = d.settings
  const [form, setForm] = useState({ name: '', phone: '', city: 'Lahore', address: '', payment: 'Cash on Delivery', notes: '' })
  const [errors, setErrors] = useState({})
  const [placed, setPlaced] = useState(null)

  const lines = cart.map((l) => ({ ...l, p: d.products.find((p) => p.id === l.productId) })).filter((l) => l.p)
  const subtotal = lines.reduce((sum, l) => sum + l.p.price * l.qty, 0)
  const delivery = subtotal >= Number(s.freeDeliveryOver || Infinity) ? 0 : Number(s.deliveryFee || 0)
  const total = subtotal + delivery
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter your full name.'
    if (!/^(\+?92|0)?3\d{2}[- ]?\d{7}$/.test(form.phone.replace(/\s/g, ''))) errs.phone = 'Enter a mobile number like 0300 1234567.'
    if (form.address.trim().length < 8) errs.address = 'Please enter your full delivery address.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const order = {
      id: 'KC-' + String(Date.now()).slice(-6),
      key: uid('o'),
      at: Date.now(),
      status: 'New',
      customer: form,
      items: lines.map((l) => ({ productId: l.p.id, name: l.p.name, price: l.p.price, qty: l.qty, option: l.option })),
      subtotal, delivery, total,
    }
    dataStore.set((dd) => ({ ...dd, orders: [order, ...(dd.orders || [])] }))
    clearCart()
    setPlaced(order)
    window.scrollTo({ top: 0 })
  }

  if (placed) {
    const pay = paymentLines(s, placed.customer.payment)
    const msg = encodeURIComponent(
      `Assalam o Alaikum! New order ${placed.id}\n` +
      placed.items.map((i) => `• ${i.name}${i.option ? ' (' + i.option + ')' : ''} x${i.qty}`).join('\n') +
      `\nTotal: ${formatPKR(placed.total)} (${placed.customer.payment})\n${placed.customer.name}, ${placed.customer.phone}\n${placed.customer.address}, ${placed.customer.city}` +
      (pay.length ? `\n\nI will pay to:\n${pay.map(([k, v]) => k + ': ' + v).join('\n')}\nI will send the payment screenshot here.` : '')
    )
    return (
      <section className="page-pad">
        <div className="wrap narrow confirm">
          <span className="eyebrow-sm">Order placed</span>
          <h1 className="h-xl">Shukriya, {placed.customer.name.split(' ')[0]}.</h1>
          <p>Your order number is <strong>{placed.id}</strong>. We will call you on {placed.customer.phone} to confirm before dispatch.</p>
          {pay.length > 0 && <PaymentBox lines={pay} amount={placed.total} orderId={placed.id} />}
          {placed.customer.payment !== 'Cash on Delivery' && !pay.length && <p className="muted">We'll send payment details on WhatsApp.</p>}
          {s.whatsapp && (
            <a className="btn btn-maroon" href={`https://wa.me/${s.whatsapp}?text=${msg}`} target="_blank" rel="noopener noreferrer">
              <Icon.Whatsapp size={18} /> Send order on WhatsApp
            </a>
          )}
          <a href="#home" className="link-gold">Continue shopping</a>
        </div>
      </section>
    )
  }

  if (!lines.length) {
    return (
      <section className="page-pad">
        <div className="wrap empty-page">
          <h1 className="h-xl">Your bag is empty.</h1>
          <a href="#shop" className="btn btn-maroon">Browse the collection</a>
        </div>
      </section>
    )
  }

  return (
    <section className="page-pad">
      <div className="wrap checkout">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <h1 className="h-xl">Checkout</h1>
          <h2 className="label">Delivery details</h2>
          <Field id="co-name" label="Full name" error={errors.name}>
            <input id="co-name" value={form.name} onChange={set('name')} autoComplete="name" />
          </Field>
          <Field id="co-phone" label="Mobile number" error={errors.phone}>
            <input id="co-phone" value={form.phone} onChange={set('phone')} placeholder="0300 1234567" inputMode="tel" autoComplete="tel" />
          </Field>
          <Field id="co-city" label="City">
            <select id="co-city" value={form.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field id="co-address" label="Full address" error={errors.address}>
            <textarea id="co-address" rows="3" value={form.address} onChange={set('address')} placeholder="House, street, area" autoComplete="street-address" />
          </Field>
          <h2 className="label">Payment</h2>
          <div className="pay-options">
            {['Cash on Delivery', 'Bank Transfer', 'JazzCash / Easypaisa'].map((m) => (
              <label key={m} className={'pay-opt' + (form.payment === m ? ' on' : '')}>
                <input type="radio" name="payment" value={m} checked={form.payment === m} onChange={set('payment')} />
                {m}
              </label>
            ))}
          </div>
          {form.payment !== 'Cash on Delivery' && (paymentLines(s, form.payment).length
            ? <PaymentBox lines={paymentLines(s, form.payment)} amount={total} />
            : <p className="muted small">We'll send account details on WhatsApp after you place the order.</p>)}
          <Field id="co-notes" label="Order notes (optional)">
            <textarea id="co-notes" rows="2" value={form.notes} onChange={set('notes')} placeholder="Stitching notes, delivery timing..." />
          </Field>
          <button className="btn btn-maroon btn-block" type="submit">Place order · {formatPKR(total)}</button>
        </form>
        <aside className="checkout-summary">
          <h2 className="h-sm">Order summary</h2>
          <ul>
            {lines.map((l, i) => (
              <li key={i}>
                <img src={img(productImage(l.p))} alt="" />
                <span>{l.p.name}{l.option && <small>Size {l.option}</small>}<small>Qty {l.qty}</small></span>
                <strong>{formatPKR(l.p.price * l.qty)}</strong>
              </li>
            ))}
          </ul>
          <div className="row-between"><span>Subtotal</span><span>{formatPKR(subtotal)}</span></div>
          <div className="row-between"><span>Delivery</span><span>{delivery ? formatPKR(delivery) : 'Free'}</span></div>
          <div className="row-between total"><span>Total</span><span>{formatPKR(total)}</span></div>
        </aside>
      </div>
    </section>
  )
}

function Field({ id, label, error, children }) {
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}
