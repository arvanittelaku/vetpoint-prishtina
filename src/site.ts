// ─────────────────────────────────────────────────────────────
// VETPOINT PRISHTINA: ALL SITE DATA (template v2)
// Facts: public Google Maps listing, researched 23 Dec 2026.
// Services are PROPOSED from what reviewers mention (vaccines, dental
// cleaning, cat hotel, surgery). The owner must confirm before launch.
// Nothing here is a price, guarantee, staff name or testimonial.
// ─────────────────────────────────────────────────────────────

export type Lang = 'sq' | 'en'
export type L = Record<Lang, string>

const q = (s: string) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s)
const u = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}${h ? `&h=${h}` : ''}`

export const SITE = {
  name: 'Vetpoint Prishtina',
  short: 'Vetpoint',
  storageKey: 'vetpoint-lang',
  category: { sq: 'Spital për kafshë', en: 'Animal hospital' } as L,
  address: 'Jakov Xoxa, Prishtinë 10000, Kosovo',
  phoneDisplay: '+383 45 693 777',
  phoneHref: 'tel:+38345693777', // Not confirmed as WhatsApp.
  rating: 4.9, // Snapshot. Re-check before launch.
  reviews: 214,
  ratingBars: [209, 0, 0, 1, 4], // 5★ → 1★ counts from Google
  mapsReviews: q('Vetpoint Prishtina'),
  mapsDirections: q('Vetpoint Prishtina, Jakov Xoxa, Prishtinë'),
  mapsEmbed: 'https://www.google.com/maps?q=' + encodeURIComponent('Vetpoint Prishtina, Jakov Xoxa, Prishtinë') + '&output=embed',
  timeZone: 'Europe/Belgrade',
  // Opening hours in minutes from midnight, indexed by JS weekday (0 = Sunday).
  hours: [
    [600, 1320], // Sun 10:00–22:00
    [540, 1440], [540, 1440], [540, 1440], [540, 1440], [540, 1440], [540, 1440], // Mon–Sat 09:00–24:00
  ] as [number, number][],
}

// Stock photos (Unsplash License). NOT the clinic's own photos.
export const IMG = {
  hero: u('1628009368231-7bb7cfcb0def', 1400, 1600),
  about: u('1516734212186-a967f81ad0d7', 1200, 1400),
  services: ['1543466835-00a7907e9de1', '1615751072497-5f5169febe17', '1518791841217-8f162f1e1131', '1629909613654-28e377c37b09'].map((id) => u(id, 900, 900)),
  gallery: ['1450778869180-41d0601e046e', '1551717743-49959800b1f6', '1495360010541-f48722b34f7d', '1574158622682-e40e69881006', '1548199973-03cce0bbc87b', '1592194996308-7b43878e84a6', '1530281700549-e82e7bf110d6', '1514888286974-6c03e2ca1dba']
    .map((id) => ({ thumb: u(id, 700, 860), full: u(id, 1800) })),
}

const days: Record<Lang, string[]> = {
  sq: ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
export const fmt = (m: number) => (m >= 1440 ? '24:00' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
export const dayName = (lang: Lang, d: number) => days[lang][d]

export const T = {
  sq: {
    title: 'Vetpoint Prishtina | Spital për kafshë në Prishtinë',
    skip: 'Kalo te përmbajtja',
    nav: [['services', 'Shërbimet'], ['reviews', 'Vlerësimet'], ['gallery', 'Galeria'], ['faq', 'Pyetje'], ['contact', 'Kontakti']] as [string, string][],
    call: 'Telefononi', callNow: 'Telefononi tani', directions: 'Udhëzimet', chat: 'Bisedë',
    openNow: 'Hapur tani', closedNow: 'Mbyllur tani', until: 'deri në', opensAt: 'hapet në', today: 'sot', tomorrow: 'nesër',
    menu: 'Menyja', closeMenu: 'Mbyll menynë', langLabel: 'Zgjidhni gjuhën', newTab: '(hapet në skedë të re)',
    hero: {
      eyebrow: 'Spital për kafshë · Prishtinë',
      title: 'Kujdes i dashur për', titleAccent: 'shokët tuaj më të mirë.',
      sub: 'Ekip i aftë, klinikë moderne dhe një ambient i sigurt për qentë dhe macet tuaja. Hapur çdo ditë, deri në mesnatë.',
      reviews: 'vlerësime në Google', lateLabel: 'Hapur deri në', lateValue: '24:00', lateSub: 'nga e hëna në të shtunë',
      imgAlt: 'Veterinere duke ekzaminuar me kujdes një mace',
    },
    stats: [['4.9★', 'vlerësim mesatar'], ['214', 'vlerësime në Google'], ['7/7', 'ditë në javë'], ['24:00', 'mbyllja, hën–sht']],
    services: {
      eyebrow: 'Shërbimet', title: 'Gjithçka që i duhet kafshës suaj, në një vend.',
      sub: 'Shërbimet që klientët përmendin më shpesh në vlerësimet e tyre.',
      items: [
        ['Vaksinimi', 'Vaksina për ta mbrojtur kafshën tuaj gjatë gjithë vitit.', 'Qen beagle i lumtur'],
        ['Pastrimi i dhëmbëve', 'Kujdes dentar për dhëmbë të shëndetshëm dhe frymëmarrje të freskët.', 'Qen me qime të arta nga afër'],
        ['Hotel për mace', 'Akomodim i sigurt për macen tuaj kur ju jeni larg.', 'Mace e qetë mbi divan'],
        ['Kirurgji dhe trajtime', 'Ndërhyrje dhe trajtime në një klinikë me pajisje moderne.', 'Dhomë moderne trajtimi'],
      ] as [string, string, string][],
      ask: 'Pyetni për këtë',
      note: 'Shërbime të propozuara sipas vlerësimeve publike. Lista përfundimtare konfirmohet nga klinika.',
    },
    about: {
      eyebrow: 'Rreth nesh', title: 'Një klinikë ku kafsha juaj ndihet e sigurt.',
      p: 'Vetpoint Prishtina është spital për kafshë në Prishtinë. Klientët e veçojnë ekipin e aftë, objektin modern dhe ambientin e sigurt. Kur kafsha juaj ka nevojë, ne jemi këtu deri vonë çdo ditë.',
      points: ['Ekip i aftë dhe informues', 'Objekt modern', 'Ambient i sigurt dhe mikpritës'],
      imgAlt: 'Qen golden retriever duke u përkëdhelur',
    },
    reviews: {
      eyebrow: 'Vlerësimet', title: 'Pse klientët na besojnë.',
      of: 'nga', based: 'bazuar në', label: 'vlerësime në Google',
      themesTitle: 'Çfarë përmendin më shpesh klientët',
      themes: [['Ekip i aftë', 7], ['Ambient i sigurt', 7], ['Klinikë moderne', 5], ['Vaksinat', 4], ['Hotel për mace', 4], ['Pastrim i dhëmbëve', 2]] as [string, number][],
      mentions: 'përmendje',
      cta: 'Lexoni të gjitha vlerësimet',
      note: 'Të dhëna nga Google Maps në kohën e hulumtimit.',
    },
    gallery: { eyebrow: 'Galeria', title: 'Miqtë tanë me katër këmbë.', note: 'Fotografi ilustruese për këtë propozim. Do të zëvendësohen me fotografi të klinikës.', alts: ['Mace dhe qen duke pushuar së bashku', 'Dy qen të lumtur', 'Mace mbi shkallë', 'Mace me sy të gjelbër', 'Dy qen duke vrapuar', 'Kotele duke luajtur', 'Qen pranë detit', 'Mace bardh e zi'], open: 'Hap fotografinë', prev: 'E mëparshmja', next: 'E radhës', close: 'Mbyll', scrollL: 'Lëviz majtas', scrollR: 'Lëviz djathtas' },
    faq: {
      eyebrow: 'Pyetje të shpeshta', title: 'Keni pyetje? Kemi përgjigje.',
      items: [
        ['Cili është orari juaj?', 'Nga e hëna në të shtunë jemi hapur 09:00–24:00, kurse të dielën 10:00–22:00.'],
        ['Ku ndodheni?', 'Në rrugën Jakov Xoxa, Prishtinë. Shtypni “Udhëzimet” për ta hapur në Google Maps.'],
        ['A keni hotel për mace?', 'Klientët përmendin hotelin për mace në vlerësime. Na telefononi për disponueshmërinë.'],
        ['Sa kushtojnë shërbimet?', 'Çmimet varen nga shërbimi dhe kafsha. Na telefononi në +383 45 693 777 për informata.'],
        ['Si mund të caktoj termin?', 'Na telefononi në +383 45 693 777 gjatë orarit të punës.'],
      ] as [string, string][],
    },
    contact: {
      eyebrow: 'Kontakti', title: 'Na vizitoni ose na telefononi.', addr: 'Adresa', phone: 'Telefoni', hours: 'Orari',
      mapTitle: 'Harta e Vetpoint Prishtina',
    },
    footer: { rights: 'Të gjitha të drejtat e rezervuara.', demo: 'Koncept uebfaqeje i përgatitur si propozim. Informacionet e biznesit dhe përmbajtja vizuale i nënshtrohen miratimit të pronarit.' },
  },
  en: {
    title: 'Vetpoint Prishtina | Animal Hospital in Prishtina',
    skip: 'Skip to content',
    nav: [['services', 'Services'], ['reviews', 'Reviews'], ['gallery', 'Gallery'], ['faq', 'FAQ'], ['contact', 'Contact']] as [string, string][],
    call: 'Call', callNow: 'Call now', directions: 'Directions', chat: 'Chat',
    openNow: 'Open now', closedNow: 'Closed now', until: 'until', opensAt: 'opens at', today: 'today', tomorrow: 'tomorrow',
    menu: 'Menu', closeMenu: 'Close menu', langLabel: 'Choose language', newTab: '(opens in a new tab)',
    hero: {
      eyebrow: 'Animal hospital · Prishtina',
      title: 'Caring vets for', titleAccent: 'your best friends.',
      sub: 'A skilled team, a modern clinic and a safe environment for your dogs and cats. Open every day, until midnight.',
      reviews: 'Google reviews', lateLabel: 'Open until', lateValue: '24:00', lateSub: 'Monday to Saturday',
      imgAlt: 'Vet gently examining a cat',
    },
    stats: [['4.9★', 'average rating'], ['214', 'Google reviews'], ['7/7', 'days a week'], ['24:00', 'closing, Mon–Sat']],
    services: {
      eyebrow: 'Services', title: 'Everything your pet needs, in one place.',
      sub: 'The services clients mention most often in their reviews.',
      items: [
        ['Vaccinations', 'Vaccines to keep your pet protected all year round.', 'Happy beagle'],
        ['Dental Cleaning', 'Dental care for healthy teeth and fresh breath.', 'Golden dog close-up'],
        ['Cat Hotel', 'Safe boarding for your cat while you are away.', 'Calm cat on a sofa'],
        ['Surgery & Treatment', 'Procedures and treatment in a clinic with modern facilities.', 'Modern treatment room'],
      ] as [string, string, string][],
      ask: 'Ask about this',
      note: 'Proposed services based on public reviews. The final list is confirmed by the clinic.',
    },
    about: {
      eyebrow: 'About', title: 'A clinic where your pet feels safe.',
      p: "Vetpoint Prishtina is an animal hospital in Prishtina. Clients highlight the skilled team, the modern facilities and the safe environment. When your pet needs help, we're here late every day.",
      points: ['Skilled, informative team', 'Modern facilities', 'Safe, welcoming environment'],
      imgAlt: 'Golden retriever being petted',
    },
    reviews: {
      eyebrow: 'Reviews', title: 'Why clients trust us.',
      of: 'out of', based: 'based on', label: 'Google reviews',
      themesTitle: 'What clients mention most',
      themes: [['Skilled team', 7], ['Safe environment', 7], ['Modern clinic', 5], ['Vaccines', 4], ['Cat hotel', 4], ['Dental cleaning', 2]] as [string, number][],
      mentions: 'mentions',
      cta: 'Read all reviews',
      note: 'Data from Google Maps at the time of research.',
    },
    gallery: { eyebrow: 'Gallery', title: 'Our four-legged friends.', note: "Illustrative photography for this proposal. To be replaced with the clinic's own photos.", alts: ['Cat and dog resting together', 'Two happy dogs', 'Cat on stairs', 'Green-eyed cat', 'Two dogs running', 'Playful kitten', 'Dog by the sea', 'Black and white cat'], open: 'Open photo', prev: 'Previous', next: 'Next', close: 'Close', scrollL: 'Scroll left', scrollR: 'Scroll right' },
    faq: {
      eyebrow: 'FAQ', title: 'Questions? We have answers.',
      items: [
        ['What are your opening hours?', 'Monday to Saturday we are open 09:00–24:00, and Sunday 10:00–22:00.'],
        ['Where are you located?', 'On Jakov Xoxa street, Prishtina. Tap “Directions” to open it in Google Maps.'],
        ['Do you have a cat hotel?', 'Clients mention the cat hotel in their reviews. Call us to check availability.'],
        ['How much do services cost?', 'Prices depend on the service and the animal. Call +383 45 693 777 for details.'],
        ['How do I book an appointment?', 'Call us on +383 45 693 777 during opening hours.'],
      ] as [string, string][],
    },
    contact: {
      eyebrow: 'Contact', title: 'Visit us or give us a call.', addr: 'Address', phone: 'Phone', hours: 'Hours',
      mapTitle: 'Map of Vetpoint Prishtina',
    },
    footer: { rights: 'All rights reserved.', demo: 'Website concept prepared as a proposal. Business information and visual content subject to owner approval.' },
  },
}
