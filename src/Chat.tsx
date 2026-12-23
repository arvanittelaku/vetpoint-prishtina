import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Navigation, Phone, Send, X } from 'lucide-react'
import { SITE, T, dayName, fmt, type Lang } from './site'
import { getStatus } from './hours'

// ─────────────────────────────────────────────────────────────
// Demo chat assistant. Runs fully in the browser (no backend, no API
// key). It answers only from the verified facts in site.ts and sends
// everything else to a phone call. It can be upgraded later to an AI
// model behind a small server.
// ─────────────────────────────────────────────────────────────

type Action = 'call' | 'directions'
type Msg = { from: 'bot' | 'user'; text: string; actions?: Action[] }

const UI = {
  sq: {
    title: 'Asistenti i Vetpoint', subtitle: 'Asistent virtual · demo', open: 'Hap bisedën', close: 'Mbyll bisedën',
    placeholder: 'Shkruani pyetjen tuaj…', send: 'Dërgo', typing: 'Duke shkruar',
    hello: 'Përshëndetje! 👋 Jam asistenti virtual i Vetpoint Prishtina. Si mund t’ju ndihmoj?',
    chips: ['A jeni hapur tani?', 'Orari', 'Ku ndodheni?', 'Shërbimet', 'Çmimet', 'Urgjencë'],
    disclaimer: 'Përgjigje automatike nga informacionet publike. Për raste urgjente telefononi.',
  },
  en: {
    title: 'Vetpoint Assistant', subtitle: 'Virtual assistant · demo', open: 'Open chat', close: 'Close chat',
    placeholder: 'Type your question…', send: 'Send', typing: 'Typing',
    hello: "Hi there! 👋 I'm the virtual assistant for Vetpoint Prishtina. How can I help?",
    chips: ['Are you open now?', 'Opening hours', 'Where are you?', 'Services', 'Prices', 'Emergency'],
    disclaimer: 'Automatic answers from public information. For emergencies, please call.',
  },
}

// Keyword intents for both languages (lower-case, accents removed).
const INTENTS: [string, RegExp][] = [
  ['emergency', /urgj|emergj|emergenc|urgent|aksident|helm|gjak|sulm|poison|bleed|accident|hit by/],
  ['now', /tani|hapur|open now|are you open|still open|a jeni/],
  ['hours', /orar|ore|ora |mbyll|diel|shtun|fundjav|hours|time|close|sunday|saturday|weekend|today|sot|neser|tomorrow/],
  ['price', /cmim|kushton|sa kush|pagesa|price|cost|how much|fee|euro|€/],
  ['location', /ku |ku\?|adres|lokacion|rruga|harta|parking|where|address|location|direction|map|find you/],
  ['book', /termin|rezerv|caktoj|vizit|book|appoint|schedule|reserve/],
  ['phone', /telefon|numer|thirr|kontakt|call|phone|number|contact|whatsapp|viber/],
  ['vaccine', /vaksin|vaccin|shot|rabies|terbim/],
  ['dental', /dhemb|dental|teeth|tooth/],
  ['hotel', /hotel|akomodim|strehim|board|stay|pet sit/],
  ['surgery', /operac|kirurg|steriliz|kastr|surgery|operation|neuter|spay/],
  ['services', /sherbim|ofroni|beni|service|offer|do you do|treat|trajtim|qen|mace|dog|cat|kafsh|pet/],
  ['thanks', /falemnderit|faleminderit|rrofsh|thank|thx/],
  ['hello', /^(hi|hello|hey|pershendetje|tung|mirdita|miredita|ckemi|alo)\b/],
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ë/g, 'e').replace(/ç/g, 'c')

function hoursText(lang: Lang) {
  const wk = `${dayName(lang, 1)} – ${dayName(lang, 6)}: ${fmt(SITE.hours[1][0])}–${fmt(SITE.hours[1][1])}`
  const su = `${dayName(lang, 0)}: ${fmt(SITE.hours[0][0])}–${fmt(SITE.hours[0][1])}`
  return `${wk}\n${su}`
}

function statusText(lang: Lang) {
  const s = getStatus()
  if (lang === 'sq') {
    return s.open ? `Po, jemi hapur tani, deri në ${s.closesAt}. 🟢` : `Tani jemi mbyllur. Hapemi ${s.opensTomorrow ? 'nesër' : 'sot'} në ${s.opensAt}.`
  }
  return s.open ? `Yes, we're open right now until ${s.closesAt}. 🟢` : `We're closed right now. We open ${s.opensTomorrow ? 'tomorrow' : 'today'} at ${s.opensAt}.`
}

export function answer(input: string, lang: Lang): Msg {
  const t = norm(input)
  const intent = INTENTS.find(([, re]) => re.test(t))?.[0]
  const sq = lang === 'sq'
  const svc = T[lang].services.items.map((i) => '• ' + i[0]).join('\n')
  switch (intent) {
    case 'emergency': {
      const s = getStatus()
      if (s.open) return { from: 'bot', text: sq ? `Nëse është urgjencë, telefononi menjëherë në ${SITE.phoneDisplay}. Jemi hapur deri në ${s.closesAt}.` : `If it's an emergency, call us right away on ${SITE.phoneDisplay}. We're open until ${s.closesAt}.`, actions: ['call', 'directions'] }
      return { from: 'bot', text: sq ? `Tani jemi jashtë orarit (hapemi ${s.opensTomorrow ? 'nesër' : 'sot'} në ${s.opensAt}). Mund të provoni të na telefononi në ${SITE.phoneDisplay}; nëse nuk përgjigjemi, ju lutemi kontaktoni shërbimin veterinar më të afërt që është hapur.` : `We're outside opening hours right now (we open ${s.opensTomorrow ? 'tomorrow' : 'today'} at ${s.opensAt}). You can try calling ${SITE.phoneDisplay}; if there's no answer, please contact the nearest open veterinary service.`, actions: ['call'] }
    }
    case 'now':
      return { from: 'bot', text: statusText(lang), actions: ['call'] }
    case 'hours':
      return { from: 'bot', text: (sq ? 'Orari ynë:\n' : 'Our opening hours:\n') + hoursText(lang) + '\n\n' + statusText(lang) }
    case 'price':
      return { from: 'bot', text: sq ? 'Çmimet varen nga shërbimi dhe nga kafsha, prandaj nuk mund t’i jap këtu. Na telefononi dhe stafi ju informon me kënaqësi.' : "Prices depend on the service and the animal, so I can't quote them here. Give us a call and the team will be happy to help.", actions: ['call'] }
    case 'location':
      return { from: 'bot', text: sq ? `Ndodhemi në ${SITE.address}. 📍` : `We're at ${SITE.address}. 📍`, actions: ['directions'] }
    case 'book':
      return { from: 'bot', text: sq ? `Për të caktuar termin, na telefononi në ${SITE.phoneDisplay} gjatë orarit të punës.` : `To book an appointment, call us on ${SITE.phoneDisplay} during opening hours.`, actions: ['call'] }
    case 'phone':
      return { from: 'bot', text: sq ? `Numri ynë i telefonit: ${SITE.phoneDisplay}` : `Our phone number: ${SITE.phoneDisplay}`, actions: ['call'] }
    case 'vaccine':
      return { from: 'bot', text: sq ? 'Po, klientët tanë vijnë te ne për vaksinim. Na telefononi për të caktuar termin. 💉' : 'Yes, clients come to us for vaccinations. Call us to book a visit. 💉', actions: ['call'] }
    case 'dental':
      return { from: 'bot', text: sq ? 'Po, ofrohet pastrimi i dhëmbëve për kafshët. Na telefononi për detaje. 🦷' : 'Yes, dental cleaning for pets is available. Call us for details. 🦷', actions: ['call'] }
    case 'hotel':
      return { from: 'bot', text: sq ? 'Kemi hotel për mace. 🐱 Na telefononi për të kontrolluar disponueshmërinë për datat tuaja.' : 'We have a cat hotel. 🐱 Call us to check availability for your dates.', actions: ['call'] }
    case 'surgery':
      return { from: 'bot', text: sq ? 'Kryejmë ndërhyrje dhe trajtime në klinikë me pajisje moderne. Për rastin tuaj konkret, na telefononi.' : 'We carry out procedures and treatment in a clinic with modern facilities. Call us about your specific case.', actions: ['call'] }
    case 'services':
      return { from: 'bot', text: (sq ? 'Disa nga shërbimet tona:\n' : 'Some of our services:\n') + svc + (sq ? '\n\nPër çdo pyetje tjetër, na telefononi.' : '\n\nFor anything else, give us a call.'), actions: ['call'] }
    case 'thanks':
      return { from: 'bot', text: sq ? 'Ju lutem! 🐾 Jemi këtu nëse keni nevojë për diçka tjetër.' : "You're welcome! 🐾 We're here if you need anything else." }
    case 'hello':
      return { from: 'bot', text: sq ? 'Përshëndetje! Mund t’ju tregoj orarin, adresën, shërbimet ose t’ju lidh me telefon.' : 'Hello! I can tell you our hours, address and services, or connect you by phone.' }
    default:
      return { from: 'bot', text: sq ? 'Më vjen keq, për këtë nuk kam informacion. Stafi ynë ju përgjigjet me kënaqësi në telefon.' : "Sorry, I don't have that information. Our team will gladly answer by phone.", actions: ['call'] }
  }
}

export default function Chat({ lang, open, setOpen }: { lang: Lang; open: boolean; setOpen: (v: boolean) => void }) {
  const ui = UI[lang]
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Restart the conversation in the selected language.
  useEffect(() => { setMsgs([{ from: 'bot', text: ui.hello }]) }, [ui.hello])
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }) }, [msgs, typing])
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50) }, [open])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, setOpen])

  const ask = (q: string) => {
    if (!q.trim() || typing) return
    setMsgs((m) => [...m, { from: 'user', text: q.trim() }])
    setText('')
    setTyping(true)
    setTimeout(() => { setMsgs((m) => [...m, answer(q, lang)]); setTyping(false) }, 650)
  }

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? ui.close : ui.open}
        aria-expanded={open}
        aria-controls="chat-panel"
        className="fixed bottom-24 right-4 z-[60] hidden h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition-transform hover:scale-105 md:bottom-6 md:right-6 md:flex"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {open && (
        <section
          id="chat-panel"
          role="dialog"
          aria-label={ui.title}
          className="pop fixed inset-x-3 bottom-20 z-[60] flex max-h-[75dvh] flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl md:inset-x-auto md:bottom-24 md:right-6 md:w-[380px]"
        >
          <header className="flex items-center gap-3 bg-brand px-5 py-4 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg" aria-hidden>🐾</span>
            <div className="flex-1">
              <p className="display text-[15px] font-bold">{ui.title}</p>
              <p className="text-xs text-white/75">{ui.subtitle}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label={ui.close} className="rounded-full p-1.5 hover:bg-white/15"><X size={20} /></button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-bg px-4 py-5" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${m.from === 'user' ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md border border-line bg-surface text-ink'}`}>
                  {m.text}
                  {m.actions && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.actions.includes('call') && (
                        <a href={SITE.phoneHref} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white"><Phone size={13} aria-hidden /> {T[lang].callNow}</a>
                      )}
                      {m.actions.includes('directions') && (
                        <a href={SITE.mapsDirections} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-brand-dark"><Navigation size={13} aria-hidden /> {T[lang].directions}</a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start" aria-label={ui.typing}>
                <div className="typing flex gap-1 rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3">
                  <span className="h-2 w-2 rounded-full bg-muted" /><span className="h-2 w-2 rounded-full bg-muted" /><span className="h-2 w-2 rounded-full bg-muted" />
                </div>
              </div>
            )}
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-line bg-surface px-4 py-3">
            {ui.chips.map((c) => (
              <button key={c} onClick={() => ask(c)} className="shrink-0 rounded-full border border-brand/25 px-3 py-1.5 text-xs font-medium text-brand-dark transition-colors hover:bg-soft">{c}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text) }} className="flex items-center gap-2 bg-surface px-4 pb-3">
            <label htmlFor="chat-input" className="sr-only">{ui.placeholder}</label>
            <input id="chat-input" ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder={ui.placeholder} maxLength={300} autoComplete="off" className="flex-1 rounded-full border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-brand" />
            <button type="submit" aria-label={ui.send} disabled={!text.trim()} className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white disabled:opacity-40"><Send size={17} /></button>
          </form>
          <p className="bg-surface px-4 pb-3 text-center text-[10px] text-muted">{ui.disclaimer}</p>
        </section>
      )}
    </>
  )
}
