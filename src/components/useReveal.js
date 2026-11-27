import { useEffect } from 'react'

// Fade/slide sections in as they scroll into view.
// Anything already on screen at load stays visible (no hidden first frame).
export function useReveal(dep) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return
    const els = [...document.querySelectorAll('.reveal:not(.revealed)')]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed')
          e.target.classList.remove('pre-reveal')
          io.unobserve(e.target)
        }
      }),
      { rootMargin: '0px 0px -8% 0px' }
    )
    const vh = window.innerHeight
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > vh) {
        el.classList.add('pre-reveal')
        io.observe(el)
      }
    })
    return () => io.disconnect()
  }, [JSON.stringify(dep)])
}
