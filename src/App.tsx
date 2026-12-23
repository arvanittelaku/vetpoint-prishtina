import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, MapPin, Menu, MessageCircle, Navigation, Phone, Star, X } from 'lucide-react'
import { IMG, SITE, T, dayName, fmt, type Lang } from './site'
import { useOpenStatus } from './hours'
import Chat from './Chat'

const ext = { target: '_blank', rel: 'noopener noreferrer' }

function useLang() {
  const [lang, setLang] = useState<Lang>(() => {
    try { const s = localStorage.getItem(SITE.storageKey); return s === 'en' ? 'en' : 'sq' } catch { return 'sq' }
  })
  useEffect(() => {
    try { localStorage.setItem(SITE.storageKey, lang) } catch { /* ignore */ }
    document.documentElement.lang = lang
    document.title = T[lang].title
  }, [lang])
  return [lang, setLang] as const
}

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.1 })
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function LangSwitch({ lang, setLang, label }: { lang: Lang; setLang: (l: Lang) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-line bg-surface p-0.5 text-xs font-semibold">
      {(['sq', 'en'] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`rounded-full px-2.5 py-1 uppercase transition-colors ${lang === l ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-dark">{children}</p>
}

export default function App() {
  const [lang, setLang] = useLang()
  const t = T[lang]
  const status = useOpenStatus()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [chat, setChat] = useState(false)
  const [faq, setFaq] = useState<number | null>(0)
  const [lb, setLb] = useState<number | null>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const lbClose = useRef<HTMLButtonElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  useReveal()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const n = IMG.gallery.length
  const closeLb = useCallback(() => { setLb(null); lastFocus.current?.focus() }, [])
  useEffect(() => {
    document.body.style.overflow = lb !== null || menu ? 'hidden' : ''
    if (lb === null) return
    lbClose.current?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLb()
      if (e.key === 'ArrowRight') setLb((lb + 1) % n)
      if (e.key === 'ArrowLeft') setLb((lb - 1 + n) % n)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [lb, menu, n, closeLb])

  const statusLabel = status.open
    ? `${t.openNow} · ${t.until} ${status.closesAt}`
    : `${t.closedNow} · ${t.opensAt} ${status.opensAt}${status.opensTomorrow ? ` (${t.tomorrow})` : ''}`
  const StatusPill = ({ className = '' }: { className?: string }) => (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold ${className}`}>
      <span className={`h-2 w-2 rounded-full ${status.open ? 'live-dot bg-green-500' : 'bg-red-400'}`} aria-hidden />
      {statusLabel}
    </span>
  )
  const scrollRail = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: 'smooth' })
  const container = 'mx-auto max-w-7xl px-5 lg:px-8'
  const h2 = 'display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl'

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-white">{t.skip}</a>

      {/* ───── HEADER ───── */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all ${scrolled || menu ? 'border-b border-line bg-bg/90 backdrop-blur-md' : 'bg-transparent'}`}>
        <div className={`${container} flex h-[72px] items-center justify-between gap-4`}>
          <a href="#home" className="flex items-center gap-2.5" aria-label={`${SITE.name}, ${lang === 'sq' ? 'kthehu në fillim' : 'back to top'}`}>
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={36} height={36} className="h-9 w-9" />
            <span className="leading-none">
              <span className="display block text-lg font-extrabold">Vetpoint</span>
              <span className="block text-[11px] font-medium text-muted">{t.hero.eyebrow.split('·')[0].trim()} · Prishtinë</span>
            </span>
          </a>
          <nav aria-label={lang === 'sq' ? 'Navigimi kryesor' : 'Main navigation'} className="hidden items-center gap-7 lg:flex">
            {t.nav.map(([id, label]) => <a key={id} href={`#${id}`} className="text-sm font-medium text-muted transition-colors hover:text-ink">{label}</a>)}
          </nav>
          <div className="flex items-center gap-3">
            <LangSwitch lang={lang} setLang={setLang} label={t.langLabel} />
            <a href={SITE.phoneHref} className="hidden items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:inline-flex"><Phone size={15} aria-hidden /> {t.call}</a>
            <button onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="mnav" aria-label={menu ? t.closeMenu : t.menu} className="rounded-full p-2 lg:hidden">{menu ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
        {menu && (
          <div id="mnav" className="h-[calc(100dvh-72px)] border-t border-line bg-bg px-5 py-6 lg:hidden">
            <ul>{t.nav.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={() => setMenu(false)} className="display block border-b border-line py-4 text-2xl font-bold">{label}</a></li>)}</ul>
            <StatusPill className="mt-8 text-muted" />
          </div>
        )}
      </header>

      <main id="main">
        {/* ───── HERO ───── */}
        <section id="home" className="relative overflow-hidden pb-16 pt-28 lg:pb-24 lg:pt-36">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-soft blur-3xl" aria-hidden />
          <div className={`${container} relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
            <div>
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <Eyebrow>{t.hero.eyebrow}</Eyebrow>
                <StatusPill className="mb-4 rounded-full border border-line bg-surface px-3 py-1 text-ink" />
              </div>
              <h1 className="display text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
                {t.hero.title} <span className="text-brand">{t.hero.titleAccent}</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.hero.sub}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-4 font-semibold text-white shadow-lg shadow-brand/20 transition-colors hover:bg-brand-dark"><Phone size={18} aria-hidden /> {t.callNow}</a>
                <button onClick={() => setChat(true)} className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-7 py-4 font-semibold transition-colors hover:border-ink"><MessageCircle size={18} aria-hidden /> {lang === 'sq' ? 'Bisedoni me ne' : 'Chat with us'}</button>
              </div>
              <a href="#reviews" className="mt-9 inline-flex items-center gap-3">
                <span className="flex text-accent" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} fill="currentColor" strokeWidth={0} />)}</span>
                <span className="text-sm"><strong>{SITE.rating}</strong> <span className="text-muted">· {SITE.reviews} {t.hero.reviews}</span></span>
              </a>
            </div>
            <div className="relative">
              <div className="overflow-hidden rounded-[2rem] shadow-2xl shadow-ink/10">
                <img src={IMG.hero} alt={t.hero.imgAlt} fetchPriority="high" width={1400} height={1600} className="aspect-[4/4.4] w-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-xl sm:-left-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft text-brand"><Clock size={22} aria-hidden /></span>
                <span><span className="block text-xs text-muted">{t.hero.lateLabel}</span><span className="display block text-xl font-extrabold">{t.hero.lateValue}</span><span className="block text-[11px] text-muted">{t.hero.lateSub}</span></span>
              </div>
            </div>
          </div>
        </section>

        {/* ───── STATS ───── */}
        <section aria-label={lang === 'sq' ? 'Shifrat' : 'Key figures'} className="border-y border-line bg-surface">
          <dl className={`${container} grid grid-cols-2 divide-line py-8 lg:grid-cols-4 lg:divide-x`}>
            {t.stats.map(([v, l]) => (
              <div key={l} className="px-4 py-3 text-center"><dt className="sr-only">{l}</dt><dd><span className="display block text-3xl font-extrabold text-brand lg:text-4xl">{v}</span><span className="mt-1 block text-sm text-muted">{l}</span></dd></div>
            ))}
          </dl>
        </section>

        {/* ───── SERVICES ─────  Proposed from reviews; owner must confirm. */}
        <section id="services" className="py-20 lg:py-28">
          <div className={container}>
            <div className="reveal mb-12 max-w-2xl"><Eyebrow>{t.services.eyebrow}</Eyebrow><h2 className={h2}>{t.services.title}</h2><p className="mt-4 text-lg text-muted">{t.services.sub}</p></div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.services.items.map(([title, desc, alt], i) => (
                <article key={title} className="reveal group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-shadow hover:shadow-xl hover:shadow-ink/5" style={{ transitionDelay: `${i * 70}ms` }}>
                  <div className="overflow-hidden"><img src={IMG.services[i]} alt={alt} loading="lazy" decoding="async" width={900} height={900} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="display text-xl font-bold">{title}</h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{desc}</p>
                    <button onClick={() => setChat(true)} className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand hover:text-brand-dark">{t.services.ask} <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" /></button>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted">* {t.services.note}</p>
          </div>
        </section>

        {/* ───── ABOUT ───── */}
        <section className="bg-soft py-20 lg:py-28">
          <div className={`${container} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
            <img src={IMG.about} alt={t.about.imgAlt} loading="lazy" decoding="async" width={1200} height={1400} className="reveal aspect-[5/5] w-full rounded-[2rem] object-cover lg:aspect-[5/5.6]" />
            <div className="reveal">
              <Eyebrow>{t.about.eyebrow}</Eyebrow>
              <h2 className={h2}>{t.about.title}</h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">{t.about.p}</p>
              <ul className="mt-8 space-y-4">
                {t.about.points.map((p) => <li key={p} className="flex items-center gap-3 font-medium"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white"><Check size={15} aria-hidden /></span>{p}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* ───── REVIEWS ─────  Snapshot from Google. Re-check before launch. */}
        <section id="reviews" className="py-20 lg:py-28">
          <div className={container}>
            <div className="reveal mb-12 max-w-2xl"><Eyebrow>{t.reviews.eyebrow}</Eyebrow><h2 className={h2}>{t.reviews.title}</h2></div>
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="reveal rounded-3xl bg-ink p-8 text-white lg:col-span-2">
                <p className="display text-7xl font-extrabold">{SITE.rating}</p>
                <div className="mt-3 flex text-accent" role="img" aria-label={`${SITE.rating} ${t.reviews.of} 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={20} fill="currentColor" strokeWidth={0} />)}</div>
                <p className="mt-3 text-white/70">{t.reviews.based} {SITE.reviews} {t.reviews.label}</p>
                <ul className="mt-8 space-y-2.5" aria-label={lang === 'sq' ? 'Shpërndarja e vlerësimeve' : 'Rating breakdown'}>
                  {SITE.ratingBars.map((c, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <span className="w-6 text-white/70">{5 - i}★</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-accent" style={{ width: `${(c / SITE.reviews) * 100}%` }} /></span>
                      <span className="w-8 text-right tabular-nums text-white/70">{c}</span>
                    </li>
                  ))}
                </ul>
                <a href={SITE.mapsReviews} {...ext} className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink">{t.reviews.cta} <ArrowRight size={15} aria-hidden /><span className="sr-only">{t.newTab}</span></a>
              </div>
              <div className="reveal rounded-3xl border border-line bg-surface p-8 lg:col-span-3">
                <h3 className="display text-xl font-bold">{t.reviews.themesTitle}</h3>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {t.reviews.themes.map(([th, c]) => (
                    <li key={th} className="flex items-center justify-between rounded-2xl bg-bg px-5 py-4">
                      <span className="font-medium">{th}</span>
                      <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">{c} {t.reviews.mentions}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-xs text-muted">{t.reviews.note}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ───── GALLERY ─────  Stock photos. Replace with the clinic's own. */}
        <section id="gallery" className="bg-surface py-20 lg:py-28">
          <div className={container}>
            <div className="reveal mb-10 flex items-end justify-between gap-6">
              <div><Eyebrow>{t.gallery.eyebrow}</Eyebrow><h2 className={h2}>{t.gallery.title}</h2></div>
              <div className="hidden gap-2 sm:flex">
                <button onClick={() => scrollRail(-1)} aria-label={t.gallery.scrollL} className="rounded-full border border-line p-3 hover:border-ink"><ChevronLeft size={20} /></button>
                <button onClick={() => scrollRail(1)} aria-label={t.gallery.scrollR} className="rounded-full border border-line p-3 hover:border-ink"><ChevronRight size={20} /></button>
              </div>
            </div>
          </div>
          <div ref={rail} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            {IMG.gallery.map((g, i) => (
              <button key={g.thumb} onClick={() => { lastFocus.current = document.activeElement as HTMLElement; setLb(i) }} aria-label={`${t.gallery.open}: ${t.gallery.alts[i]}`} className="group w-[70vw] shrink-0 snap-start overflow-hidden rounded-3xl sm:w-[320px]">
                <img src={g.thumb} alt="" loading="lazy" decoding="async" width={700} height={860} className="aspect-[7/8.6] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </button>
            ))}
          </div>
          <p className={`${container} mt-6 text-xs text-muted`}>* {t.gallery.note}</p>
        </section>

        {/* ───── FAQ ───── */}
        <section id="faq" className="py-20 lg:py-28">
          <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <div className="reveal">
              <Eyebrow>{t.faq.eyebrow}</Eyebrow><h2 className={h2}>{t.faq.title}</h2>
              <button onClick={() => setChat(true)} className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white"><MessageCircle size={18} aria-hidden /> {lang === 'sq' ? 'Pyetni asistentin' : 'Ask the assistant'}</button>
            </div>
            <div className="reveal divide-y divide-line rounded-3xl border border-line bg-surface">
              {t.faq.items.map(([qq, a], i) => (
                <div key={qq}>
                  <h3>
                    <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} aria-controls={`faq-${i}`} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold">
                      {qq}<ChevronDown size={20} aria-hidden className={`shrink-0 text-muted transition-transform ${faq === i ? 'rotate-180' : ''}`} />
                    </button>
                  </h3>
                  <div id={`faq-${i}`} hidden={faq !== i} className="px-6 pb-5 text-muted">{a}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───── CONTACT ───── */}
        <section id="contact" className="pb-24 lg:pb-28">
          <div className={container}>
            <div className="reveal grid overflow-hidden rounded-[2rem] border border-line bg-surface lg:grid-cols-2">
              <div className="p-8 lg:p-12">
                <Eyebrow>{t.contact.eyebrow}</Eyebrow>
                <h2 className={h2}>{t.contact.title}</h2>
                <dl className="mt-8 space-y-6">
                  <div className="flex gap-4"><dt className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-brand"><MapPin size={20} aria-hidden /><span className="sr-only">{t.contact.addr}</span></dt><dd className="pt-2.5">{SITE.address}</dd></div>
                  <div className="flex gap-4"><dt className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-brand"><Phone size={20} aria-hidden /><span className="sr-only">{t.contact.phone}</span></dt><dd className="pt-2.5"><a href={SITE.phoneHref} className="font-semibold hover:text-brand">{SITE.phoneDisplay}</a></dd></div>
                  <div className="flex gap-4"><dt className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-brand"><Clock size={20} aria-hidden /><span className="sr-only">{t.contact.hours}</span></dt>
                    <dd className="flex-1 pt-2.5">
                      <StatusPill className="mb-3" />
                      <ul className="space-y-1.5 text-[15px]">
                        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                          <li key={d} className={`flex justify-between gap-4 ${d === status.day ? 'font-semibold text-ink' : 'text-muted'}`}><span>{dayName(lang, d)}</span><span className="tabular-nums">{fmt(SITE.hours[d][0])} – {fmt(SITE.hours[d][1])}</span></li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark"><Phone size={17} aria-hidden /> {t.callNow}</a>
                  <a href={SITE.mapsDirections} {...ext} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3.5 font-semibold hover:border-ink"><Navigation size={17} aria-hidden /> {t.directions}<span className="sr-only">{t.newTab}</span></a>
                </div>
              </div>
              <iframe title={t.contact.mapTitle} src={SITE.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 lg:h-full lg:min-h-[520px]" />
            </div>
          </div>
        </section>
      </main>

      {/* ───── FOOTER ───── */}
      <footer className="border-t border-line bg-ink pb-24 pt-14 text-white/70 md:pb-14">
        <div className={`${container} flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between`}>
          <div>
            <p className="display text-xl font-extrabold text-white">Vetpoint Prishtina</p>
            <p className="mt-2 text-sm">{SITE.address}</p>
            <a href={SITE.phoneHref} className="mt-1 block text-sm hover:text-white">{SITE.phoneDisplay}</a>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">{t.nav.map(([id, label]) => <li key={id}><a href={`#${id}`} className="hover:text-white">{label}</a></li>)}</ul>
        </div>
        <div className={`${container} mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs lg:flex-row lg:justify-between`}>
          <p>© {new Date().getFullYear()} {SITE.name}. {t.footer.rights}</p>
          <p className="max-w-xl lg:text-right">{t.footer.demo}</p>
        </div>
      </footer>

      {/* ───── MOBILE ACTION BAR ───── */}
      <nav aria-label={lang === 'sq' ? 'Veprime të shpejta' : 'Quick actions'} className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-line bg-surface/95 backdrop-blur md:hidden">
        <a href={SITE.phoneHref} className="flex flex-col items-center gap-1 py-3 text-xs font-semibold text-brand"><Phone size={20} aria-hidden />{t.call}</a>
        <a href={SITE.mapsDirections} {...ext} className="flex flex-col items-center gap-1 py-3 text-xs font-semibold"><Navigation size={20} aria-hidden />{t.directions}</a>
        <button onClick={() => setChat(!chat)} aria-expanded={chat} className="flex flex-col items-center gap-1 py-3 text-xs font-semibold"><MessageCircle size={20} aria-hidden />{t.chat}</button>
      </nav>

      <Chat lang={lang} open={chat} setOpen={setChat} />

      {/* ───── LIGHTBOX ───── */}
      {lb !== null && (
        <div role="dialog" aria-modal="true" aria-label={t.gallery.alts[lb]} onClick={closeLb} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 text-white">
          <img src={IMG.gallery[lb].full} alt={t.gallery.alts[lb]} onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
          <button ref={lbClose} onClick={closeLb} aria-label={t.gallery.close} className="absolute right-4 top-4 rounded-full bg-white/10 p-3 hover:bg-white/20"><X size={24} /></button>
          <button onClick={(e) => { e.stopPropagation(); setLb((lb - 1 + n) % n) }} aria-label={t.gallery.prev} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20"><ChevronLeft size={28} /></button>
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % n) }} aria-label={t.gallery.next} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20"><ChevronRight size={28} /></button>
          <p className="absolute bottom-6 text-xs tracking-widest text-white/60 tabular-nums">{lb + 1} / {n}</p>
        </div>
      )}
    </>
  )
}
