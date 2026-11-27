// Thin line icons (1.5px stroke) so they match the gold/maroon line-art style.
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }
const I = (paths) => function Icon({ size = 20, ...rest }) {
  return <svg {...base} width={size} height={size} aria-hidden="true" {...rest}>{paths}</svg>
}

export const Search = I(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)
export const Heart = I(<path d="M19.5 12.6 12 20l-7.5-7.4A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 7.5 6Z" />)
export const Bag = I(<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>)
export const Menu = I(<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>)
export const Close = I(<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>)
export const Arrow = I(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>)
export const ChevronDown = I(<path d="m6 9 6 6 6-6" />)
export const Plus = I(<><path d="M12 5v14" /><path d="M5 12h14" /></>)
export const Minus = I(<path d="M5 12h14" />)
export const Instagram = I(<><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></>)
export const Facebook = I(<path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6H14v-6h2.5l.5-3.5h-3V8.6c0-.3.3-.6.6-.6Z" />)
export const Tiktok = I(<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.4 2 4 4.5 4.3" />)
export const Youtube = I(<><rect x="3" y="6" width="18" height="12" rx="3" /><path d="m10.5 9.5 4 2.5-4 2.5v-5Z" /></>)
export const Mail = I(<><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m4 7 8 6 8-6" /></>)
export const Phone = I(<path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L16 13l4 1.5v3A2 2 0 0 1 18 19.5 15.5 15.5 0 0 1 4.5 6 2 2 0 0 1 6.5 4Z" />)
export const Pin = I(<><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>)
export const Cash = I(<><rect x="3" y="6.5" width="18" height="11" rx="1.5" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v5M17.5 9.5v5" /></>)
export const Card = I(<><rect x="3" y="5.5" width="18" height="13" rx="1.5" /><path d="M3 10h18" /><path d="M7 14.5h3" /></>)
export const Bank = I(<><path d="M4 9.5 12 5l8 4.5" /><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" /><path d="M3.5 19.5h17" /></>)
export const Truck = I(<><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>)
export const Track = I(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>)
export const Shield = I(<><path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6l7-2.5Z" /><path d="m9 12 2 2 4-4" /></>)
export const Loom = I(<><path d="M4 4v16M20 4v16" /><path d="M4 7h16M4 17h16" /><path d="M8 7v10M12 7v10M16 7v10" /></>)
export const Return = I(<><path d="M4 9h11a5 5 0 0 1 0 10H8" /><path d="m8 5-4 4 4 4" /></>)
export const Thread = I(<><path d="M7 4h10M7 20h10" /><path d="M8 4c0 4 8 4 8 8s-8 4-8 8" /></>)
export const Whatsapp = I(<><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5Z" /></>)
export const Star = ({ filled = true, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.3"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8L12 3.5Z" /></svg>
)
export const Edit = I(<><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>)
export const Trash = I(<><path d="M4.5 7h15" /><path d="M9.5 7V4.5h5V7" /><path d="M6.5 7l1 13h9l1-13" /></>)
export const Upload = I(<><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M4 16v4h16v-4" /></>)
export const Grip = I(<><path d="M12 5v14" /><path d="m8 9 4-4 4 4" /><path d="m8 15 4 4 4-4" /></>)
