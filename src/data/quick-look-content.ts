/**
 * Long-form Quick Look content, keyed by product slug.
 *
 * RULES (standing rules — see memory.md):
 * - Every spec, number and claim is traceable to the product's own listing data
 *   or a named manufacturer / retailer source (see `specSource` in
 *   src/data/quick-look.ts). Unknown specs stay OUT. Estimates are labelled as
 *   estimates. Nothing is copied from another site or project.
 * - Each product's text is written from scratch for a US reader. No shared
 *   template with the product name swapped in.
 * - No prices appear in this copy, and the absence of one is never explained
 *   either: the listing is one click away and the button label says so.
 *   Listing-warranty text is never repeated — those terms belong to the seller.
 *   The ONE exception is an informational entry's guide (a product this store
 *   does not sell and cannot link to): there the manufacturer's own announced
 *   launch price may be quoted when it is attributed to the manufacturer, dated
 *   to the announcement and marked as before tax and shipping — a fixed,
 *   announced figure rather than the moving price this rule exists to keep off
 *   the page. Every price in such a guide must come from the manufacturer's own
 *   pages, and a price the manufacturer does not state stays out.
 * - The FAQ array here drives BOTH the visible FAQ cards and the FAQPage
 *   JSON-LD, so the marked-up text always matches what a reader sees.
 * - The page's product name is the only H1; this section starts at H2 and never
 *   skips a level. Aim for roughly 2,200–2,600 words of visible prose per guide
 *   (spec tables and link cards are not part of that count): depth where buyers
 *   actually have questions, never padding.
 */

export interface QuickLookLink {
  label: string
  description: string
  href: string
}

/**
 * A comparison table inside a guide section. The first cell of every row is the
 * row header, so the table reads correctly for a screen reader.
 */
export interface QuickLookTable {
  head: string[]
  rows: string[][]
}

/**
 * One optional guide section: an H3 with prose plus any sub-parts the product
 * needs. Every part renders through classes the page already uses, so a deeper
 * guide needs no new layout.
 */
export interface QuickLookSection {
  heading: string
  paragraphs?: string[]
  /** H4 sub-sections with their own prose (one rival, one troubleshooting topic). */
  subsections?: { heading: string; paragraphs: string[] }[]
  /** Card row: H4 title plus prose. */
  cards?: { title: string; body: string }[]
  table?: QuickLookTable
}

export interface QuickLookGuide {
  /** Bare product name, used in headings the component builds. */
  productName: string
  /** H2 that opens the guide section. */
  heading: string
  /** Direct-answer lead: what it is and who it suits, in two or three sentences. */
  lead: string
  overview: string[]
  /** Where to buy and what to check — never a number, never a price explanation.
   *  `link` is an optional inline pointer to the companion blog post, rendered
   *  at the end of the cost block. */
  priceSection: { heading: string; paragraphs: string[]; link?: { href: string; label: string } }
  /** Optional verified key facts, rendered as a semantic <dl>. */
  keyFacts?: { term: string; detail: string }[]
  features: { heading: string; title: string; body: string }[]
  buyers: { heading: string; should: string[]; skip: string[] }
  pros: { heading: string; pros: string[]; cons: string[] }
  buyingTips: { heading: string; paragraphs: string[] }
  /**
   * Visible FAQ cards, which also drive the page's FAQPage JSON-LD. `link` is an
   * optional plain outbound link (the manufacturer's own store or support page)
   * rendered directly under the answer; the schema's answer text includes the
   * link label, so the marked-up answer still matches the visible words.
   */
  faqs: {
    question: string
    answer: string
    link?: { href: string; label: string }
  }[]
  /** Extra sections rendered after the key features and before "who should buy".
   *  Use for the deep answers a buyer arrives with: daily use, the app,
   *  comparisons, documented fixes, care. */
  deepDive?: QuickLookSection[]
  /** Extra sections rendered after "who should buy" and before pros and cons. */
  useCases?: QuickLookSection[]
  /** "Keep exploring" cards. Blog posts are deliberately left out — the
   *  cross-link reverse lookup adds those, so no link renders twice. */
  links: QuickLookLink[]
}

export const QUICK_LOOK_GUIDES: Record<string, QuickLookGuide> = {
  'jbl-live-beam-3': {
    productName: 'JBL Live Beam 3',
    heading: 'JBL Live Beam 3 specs, features and buying guide',
    lead: 'The JBL Live Beam 3 are 10 mm earbuds with True Adaptive Noise Cancelling and a 1.45-inch touchscreen on the charging case, rated for 12 hours per charge and 48 hours in total. They suit commuters who want controls on the case and a week between plug-ins.',
    overview: [
      'JBL’s pitch here is convenience with a decent hardware base. The earbuds use 10 mm dynamic drivers with a published 20 Hz to 40 kHz response, six beamforming microphones for calls, and cancellation that adapts to the surroundings, with Ambient Aware and TalkThru for quick conversations.',
      'The case is the differentiator: a 1.45-inch touchscreen that handles controls and messages without opening the app. It also carries the battery that makes the 48-hour total possible, and the earbuds alone manage 12 hours with cancellation off or 10 with it on.',
      'The earbuds are IP55 and each weighs 5 g, with the case at 72 g. The specifications come from JBL’s own product and specification pages; the product page does not list codecs, so this page does not either.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Live Beam 3',
      paragraphs: [
        'Check what you expect from the case. The screen is genuinely useful for changing tracks and settings, but it is the heaviest part of the package and it is not what makes the sound.',
        'Check the codec question against your phone. JBL markets the pair as Hi-Res Audio Wireless but does not publish a codec list on the product page, so do not assume LDAC from the marketing line alone.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '10 mm dynamic' },
      { term: 'Battery', detail: '12 hours ANC off, 10 hours ANC on' },
      { term: 'With the case', detail: '48 hours total' },
      { term: 'Fast charge', detail: '10 minutes for 4 hours' },
      { term: 'Rating', detail: 'IP55' },
      { term: 'Case', detail: '1.45-inch touchscreen' },
    ],
    features: [
      {
        heading: 'What the Live Beam 3 is built around',
        title: 'A touchscreen case',
        body: 'A 1.45-inch screen on the case handles playback, settings and messages, and the case carries enough charge for 48 hours of playback in total.',
      },
      {
        heading: 'What the Live Beam 3 is built around',
        title: 'Adaptive cancellation and ambient modes',
        body: 'True Adaptive Noise Cancelling adjusts to the room, and Ambient Aware and TalkThru let you hear a platform announcement or a barista without removing a bud.',
      },
      {
        heading: 'What the Live Beam 3 is built around',
        title: 'Long per-charge battery',
        body: 'Twelve hours with cancellation off and ten with it on is high for an earbud, and a ten-minute charge adds four hours.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Live Beam 3, and who should skip it',
      should: [
        'You want to control playback from the case rather than your phone.',
        'You want long battery life between charges.',
        'You want adaptive cancellation and ambient modes at a mid-range price point.',
      ],
      skip: [
        'You need a published high-bitrate codec list before buying.',
        'You want the smallest possible case.',
        'You swim or shower with your earbuds; IP55 is not an immersion rating.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Live Beam 3',
      pros: [
        'Twelve hours per charge and 48 hours with the case.',
        'A 1.45-inch touchscreen for controls.',
        'Adaptive cancellation with Ambient Aware and TalkThru.',
        'IP55 and six beamforming microphones.',
      ],
      cons: [
        'The product page does not list codecs.',
        'The case adds weight and bulk for the screen.',
        'The 48-hour figure is with cancellation off.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Live Beam 3',
      paragraphs: [
        'Decide whether the screen earns its place. If you mostly control playback from a phone or a watch, you are paying for a case feature you will not use, and a simpler JBL pair with the same drivers is the better buy.',
        'If you do travel, the long per-charge figure is the stronger argument: ten hours with cancellation on covers most long-haul legs before the case is needed at all.',
      ],
    },
    faqs: [
      {
        question: 'How long do the JBL Live Beam 3 last on a charge?',
        answer: 'Twelve hours with noise cancellation off and ten with it on, for 48 hours in total with the case, according to JBL.',
      },
      {
        question: 'Do the Live Beam 3 support LDAC?',
        answer: 'JBL markets the pair as Hi-Res Audio Wireless capable, but the product page does not list codecs, so this page does not claim one.',
      },
      {
        question: 'What does the touchscreen on the case do?',
        answer: 'It handles playback and settings, displays messages and wallpapers, and lets you change modes without opening the app.',
      },
      {
        question: 'Are the Live Beam 3 waterproof?',
        answer: 'The earbuds are IP55, which covers dust and splashes rather than immersion.',
      },
    ],
    links: [
      {
        label: 'JBL Tour Pro 3',
        description: 'The flagship JBL pair with two drivers, LDAC and Auracast.',
        href: '/quick-look/jbl-tour-pro-3',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'technics-eah-az100': {
    productName: 'Technics EAH-AZ100',
    heading: 'Technics EAH-AZ100 specs, features and buying guide',
    lead: 'The Technics EAH-AZ100 are flagship earbuds built around a 10 mm magnetic fluid driver, with LDAC and LC3 support, Dolby Atmos with head tracking, Qi charging and multipoint to three devices. They suit listeners who change sources often and want the best codec each one can carry.',
    overview: [
      'The magnetic fluid driver is the piece Technics leads with: a 10 mm unit with an aluminium diaphragm and magnetic fluid in the gap, paired with a published 20 Hz to 40 kHz response and Hi-Res Audio Wireless over LDAC at up to 96 kHz and 990 kbps.',
      'The connectivity is unusually flexible. Bluetooth 5.3 covers SBC, AAC, LDAC and LC3, multipoint holds three devices at once with ten remembered, and the case charges over USB-C or Qi. The catch is that LDAC is not available while three devices are connected.',
      'Battery life depends on both the codec and the cancellation: 10 hours per charge with noise cancelling on and AAC, 28 hours with the case, but 7 and 18 hours on LDAC. The earbuds are IPX4; Technics states no rating for the case.',
    ],
    priceSection: {
      heading: 'What to check before you buy the EAH-AZ100',
      paragraphs: [
        'Check which codec your phone actually uses. The 10-hour figure assumes AAC; on LDAC it drops to 7 hours per charge, which is the number to plan a flight around.',
        'Check the ear pieces. Technics ships five sizes from XS to L, with M fitted, which is more choice than most rivals and matters for both comfort and cancellation.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '10 mm magnetic fluid driver' },
      { term: 'Battery', detail: '10 hours ANC on with AAC, 28 hours with the case' },
      { term: 'On LDAC', detail: '7 hours per charge, 18 hours with the case' },
      { term: 'Codecs', detail: 'SBC, AAC, LDAC and LC3' },
      { term: 'Charging', detail: 'USB-C or Qi, 15 minutes for 90 minutes' },
      { term: 'Rating', detail: 'IPX4 earbuds only' },
    ],
    features: [
      {
        heading: 'What the EAH-AZ100 is built around',
        title: 'A magnetic fluid driver',
        body: 'Technics builds its flagship earbud around a 10 mm magnetic fluid driver with an aluminium diaphragm, and publishes a 20 Hz to 40 kHz response.',
      },
      {
        heading: 'What the EAH-AZ100 is built around',
        title: 'Three-device multipoint',
        body: 'Three devices can stay connected at once, with ten remembered, and the codec list covers SBC, AAC, LDAC and LC3. LDAC is not available in three-device mode.',
      },
      {
        heading: 'What the EAH-AZ100 is built around',
        title: 'Qi charging and Dolby Atmos',
        body: 'The case charges over USB-C or a Qi pad, and the earbuds support Dolby Atmos with Dolby Head Tracking for spatial audio from supported sources.',
      },
    ],
    buyers: {
      heading: 'Who should buy the EAH-AZ100, and who should skip it',
      should: [
        'You switch between a laptop, a tablet and a phone and want all three connected.',
        'You want LDAC and spatial audio from a sealed earbud.',
        'You want Qi charging and a quick top-up before a commute.',
      ],
      skip: [
        'You want a rating for workouts in the rain: IPX4 is splash resistance and the case has no rating.',
        'You want maximum battery life on a high-bitrate codec; LDAC cuts it to 7 hours.',
        'You need aptX.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the EAH-AZ100',
      pros: [
        'Three-device multipoint with ten remembered.',
        'LDAC, LC3 and Hi-Res Audio Wireless support.',
        'Qi charging alongside USB-C.',
        'Five ear-piece sizes in the box.',
      ],
      cons: [
        'LDAC is unavailable with three devices connected.',
        'Battery life on LDAC drops to 7 hours per charge.',
        'IPX4 applies to the earbuds only, and the case is not rated.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the EAH-AZ100',
      paragraphs: [
        'Think about the codec you will actually use. On AAC the earbuds last 10 hours per charge; on LDAC that falls to 7. A commuter who values the sound of LDAC and a traveller who needs the hours are two different buyers for the same pair.',
        'Then check the case rating against your habits. IPX4 on the buds covers sweat and a light splash, and the case has no stated rating at all, so a gym bag in the rain is not covered by anything Technics publishes.',
      ],
    },
    faqs: [
      {
        question: 'Do the Technics EAH-AZ100 support LDAC?',
        answer: 'Yes. Technics lists SBC, AAC, LDAC and LC3, with LDAC supporting up to 96 kHz and 990 kbps. LDAC is not available while three devices are connected.',
      },
      {
        question: 'How long is the EAH-AZ100 battery life?',
        answer: 'Ten hours per charge with noise cancelling on and AAC, or 28 hours with the case. On LDAC those figures fall to 7 and 18 hours.',
      },
      {
        question: 'Are the EAH-AZ100 waterproof?',
        answer: 'The earbuds are IPX4, which is splash resistance. Technics states no water-resistance rating for the charging case.',
      },
      {
        question: 'Can the EAH-AZ100 charge wirelessly?',
        answer: 'Yes. The case charges over USB-C or a Qi pad, and 15 minutes gives about 90 minutes of playback.',
      },
    ],
    links: [
      {
        label: 'JBL Tour Pro 3',
        description: 'Another LDAC pair, with a touchscreen case instead of three-device multipoint.',
        href: '/quick-look/jbl-tour-pro-3',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'nothing-ear-2024': {
    productName: 'Nothing Ear (2024)',
    heading: 'Nothing Ear (2024) specs, features and buying guide',
    lead: 'The Nothing Ear (2024) is the second-generation model of Nothing’s flagship earbud, with an 11 mm ceramic-diaphragm driver, noise cancellation rated to 45 dB and support for LDAC and LHDC 5.0. It suits Android listeners who want high-bitrate codecs in a sealed earbud.',
    overview: [
      'Nothing’s upgrade path for this model is inside the bud: a redesigned 11 mm driver with a ceramic diaphragm, cancellation quoted up to 45 dB, and codec support that reaches LDAC and LHDC 5.0 for 24-bit audio. On a phone that supports either codec, that is the part of the specification that matters most.',
      'The rest is a normal flagship set: 8.5 hours per charge with ANC off and 5.2 with it on, 40.5 and 24 hours with the case, IP54 on the buds and IP55 on the case, three microphones per earbud and dual connection to two devices.',
      'Every figure here comes from Nothing’s own product page, read in December 2026. We have not measured the earbuds, so the notes on noise cancellation and sound describe the published design rather than a test result.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Nothing Ear (2024)',
      paragraphs: [
        'Check the phone you will pair it with. LDAC and LHDC 5.0 are the headline codecs, and neither is available on an iPhone, which falls back to AAC. The earbuds still work, but the reason to choose this model is weaker.',
        'Check that the listing is the 2024 model and not the original Nothing Ear (1) or Ear (2). They share the transparent design language, and the generation in the title is the reliable difference.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '11 mm dynamic with a ceramic diaphragm' },
      { term: 'Noise cancellation', detail: 'Up to 45 dB' },
      { term: 'Battery', detail: '8.5 hours ANC off, 5.2 hours ANC on' },
      { term: 'With the case', detail: '40.5 hours ANC off, 24 hours ANC on' },
      { term: 'Codecs', detail: 'AAC, SBC, LDAC and LHDC 5.0' },
      { term: 'Rating', detail: 'IP54 earbuds, IP55 case' },
    ],
    features: [
      {
        heading: 'What the Nothing Ear (2024) is built around',
        title: 'An 11 mm ceramic-diaphragm driver',
        body: 'Nothing fits a larger driver than its earlier buds and pairs it with a ceramic diaphragm, and supports 24-bit audio over LDAC and LHDC 5.0.',
      },
      {
        heading: 'What the Nothing Ear (2024) is built around',
        title: 'Cancellation up to 45 dB',
        body: 'Smart ANC and Adaptive ANC adjust the cancellation to the surroundings, and Transparency lets the room back in. Each earbud carries three microphones.',
      },
      {
        heading: 'What the Nothing Ear (2024) is built around',
        title: 'A full week of commuting in the case',
        body: '8.5 hours per charge and 40.5 hours with the case, or 5.2 and 24 with cancellation on. Ten minutes in the case adds ten hours.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Nothing Ear (2024), and who should skip it',
      should: [
        'You use an Android phone that supports LDAC or LHDC and want 24-bit audio.',
        'You want strong cancellation in a sealed earbud with a case that lasts a week.',
        'You like the transparent design and want the equaliser and hearing profile in the app.',
      ],
      skip: [
        'You use an iPhone, where the high-bitrate codecs go unused.',
        'You want aptX.',
        'You want an open-ear design where you can hear the room; this model seals the canal.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Nothing Ear (2024)',
      pros: [
        'LDAC and LHDC 5.0 support for 24-bit audio on compatible Android phones.',
        'Cancellation quoted up to 45 dB.',
        '40.5 hours of playback with the case, and a 10-minute charge for 10 hours.',
        'IP54 buds and an IP55 case, plus dual connection.',
      ],
      cons: [
        '5.2 hours per charge with cancellation on is short for a long flight.',
        'No aptX support.',
        'The high-bitrate codecs need the right phone to be worth having.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Nothing Ear (2024)',
      paragraphs: [
        'Check the codec support on your phone before you buy. On an Android phone with LDAC or LHDC the earbuds have a real edge on paper; on an iPhone the case, the cancellation and the battery are the whole story.',
        'Then decide how much cancellation-on battery you need. The 5.2-hour figure is the one that applies on a flight, and the case is what covers the rest of the journey.',
      ],
    },
    faqs: [
      {
        question: 'Do the Nothing Ear (2024) support LDAC?',
        answer: 'Yes. Nothing lists AAC, SBC, LDAC and LHDC 5.0, and describes the pair as 24-bit Hi-Res capable over LDAC and LHDC.',
      },
      {
        question: 'How long does the Nothing Ear (2024) last with ANC on?',
        answer: '5.2 hours on the earbuds and 24 hours with the case, against 8.5 and 40.5 hours with noise cancellation off.',
      },
      {
        question: 'Are the Nothing Ear (2024) waterproof?',
        answer: 'The earbuds are IP54 and the charging case is IP55, which covers dust and splashes rather than swimming.',
      },
      {
        question: 'Can the Nothing Ear (2024) connect to two devices?',
        answer: 'Yes. Nothing lists Dual Connection, which keeps two devices connected at once.',
      },
    ],
    links: [
      {
        label: 'Nothing Ear (open)',
        description: 'The open-ear alternative from the same maker.',
        href: '/quick-look/nothing-ear-open',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'nothing-ear-open': {
    productName: 'Nothing Ear (open)',
    heading: 'Nothing Ear (open) specs, features and buying guide',
    lead: 'The Nothing Ear (open) is an open-ear earbud that rests outside the ear canal and uses a 14.2 mm titanium-coated driver to make up for the seal it does not have. It is for people who want music and awareness at the same time, not for anyone trying to block out a plane.',
    overview: [
      'The design is the point. Nothing uses a larger 14.2 mm driver than its sealed earbuds, with a titanium-coated PET diaphragm, and a stepped driver layout with the company’s Sound Seal System to direct sound towards the ear without sealing it. There is no noise cancellation, because there is nothing to cancel around.',
      'What you get instead is lightness and awareness. Each earbud weighs 8.1 g, the case is 19 mm thick and carries 30 hours on top of the buds’ 8, and both the buds and the case are IP54. Two microphones per earbud with AI Clear Voice Technology handle calls.',
      'The figures come from Nothing’s own product page. Where the page is silent — the frequency response, for example — this page stays silent too.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Nothing Ear (open)',
      paragraphs: [
        'Check the fit style. These sit outside the canal rather than inside it, which is comfortable for hours and lets the room in; if you need isolation, this is the wrong product and a sealed earbud is the right one.',
        'Check the codec question as well. Nothing lists AAC and SBC only, so there is no LDAC here even though the same company sells earbuds that support it.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '14.2 mm titanium-coated PET diaphragm' },
      { term: 'Design', detail: 'Open-ear, sits outside the canal' },
      { term: 'Battery', detail: '8 hours, 30 hours with the case' },
      { term: 'Weight', detail: '8.1 g per earbud' },
      { term: 'Rating', detail: 'IP54 earbuds and case' },
      { term: 'Codecs', detail: 'AAC and SBC' },
    ],
    features: [
      {
        heading: 'What the Nothing Ear (open) is built around',
        title: 'A large driver for an open fit',
        body: 'A 14.2 mm titanium-coated driver does the work that a sealed ear canal normally does, with Bass Enhance in the app for the low end.',
      },
      {
        heading: 'What the Nothing Ear (open) is built around',
        title: 'Awareness by design',
        body: 'The earbuds leave the canal clear, so traffic and conversation come through. There is no ANC and no transparency mode, because the ear is never closed.',
      },
      {
        heading: 'What the Nothing Ear (open) is built around',
        title: 'A thin case with a week of charge',
        body: 'The case is 19 mm thick and adds 30 hours to the buds’ 8, and both parts are IP54. Ten minutes gives two hours of music.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Nothing Ear (open), and who should skip it',
      should: [
        'You want earbuds you can wear for hours without pressure in the canal.',
        'You want to hear traffic, a doorbell or a colleague while listening.',
        'You want a case that is thin enough for a pocket and still adds 30 hours.',
      ],
      skip: [
        'You want noise cancellation on a flight, a train or in an open office.',
        'You want LDAC or aptX; this model is AAC and SBC only.',
        'You want deep bass at high volume — an open fit cannot pressurise the ear.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Nothing Ear (open)',
      pros: [
        'Comfortable for long wear, with nothing pressing into the ear canal.',
        'The ears stay open, which suits running, cycling and an office.',
        'IP54 on the earbuds and on the case, which is unusual for an open design.',
        'A 19 mm case with 30 hours of extra playback.',
      ],
      cons: [
        'No noise cancellation and no transparency mode.',
        'AAC and SBC only.',
        'Nothing’s page does not state a frequency response.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Nothing Ear (open)',
      paragraphs: [
        'Decide what the open fit is for before you buy. For running, cycling and desk work where you need to hear what is happening, the design is the feature; for a flight, it is a limitation and a sealed pair will serve you better.',
        'Then try the Bass Enhance setting early. An open earbud depends more on the fit and the EQ than a sealed one, and the app is where the difference between thin and full lives.',
      ],
    },
    faqs: [
      {
        question: 'Do the Nothing Ear (open) have noise cancellation?',
        answer: 'No. They are open-ear earbuds that leave the ear canal clear, and Nothing lists no ANC or transparency mode.',
      },
      {
        question: 'How long do the Nothing Ear (open) last on a charge?',
        answer: '8 hours of music on the earbuds and 30 hours with the case, or 6 and 24 hours of talk time.',
      },
      {
        question: 'Do the Nothing Ear (open) support LDAC?',
        answer: 'No. Nothing lists AAC and SBC for this model.',
      },
      {
        question: 'Is the Nothing Ear (open) case waterproof?',
        answer: 'The case is IP54, the same rating as the earbuds, so it handles dust and splashes rather than immersion.',
      },
    ],
    links: [
      {
        label: 'Nothing Ear (2024)',
        description: 'The sealed, noise-cancelling model with LDAC and LHDC.',
        href: '/quick-look/nothing-ear-2024',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'jbl-tour-pro-3': {
    productName: 'JBL Tour Pro 3',
    heading: 'JBL Tour Pro 3 specs, features and buying guide',
    lead: 'The JBL Tour Pro 3 are flagship earbuds that pair a 10.2 mm dynamic driver with a balanced armature, support LDAC and Auracast, and ship in a charging case with a 1.57-inch touchscreen. They are for travellers who want control on the case and a codec list that goes beyond AAC.',
    overview: [
      'Two drivers per earbud is the unusual part of the hardware: a 10.2 mm dynamic unit for the low end and a balanced armature for the rest, with a published response of 20 Hz to 40 kHz. Add LDAC and Hi-Res Audio Wireless and this is a pair aimed at listeners who care about the source file.',
      'The case is where JBL has spent the money. It has a 1.57-inch touchscreen for controls, a USB-C connection and a 3.5 mm input so it can take audio from a laptop or a plane seat, and Auracast support for broadcast audio. Those features belong to the case, not to the earbuds on their own.',
      'Battery life is 11 hours with ANC off and 8 with it on, for 44 hours total with the case, and IP55 covers dust and splashes rather than immersion. The figures here come from JBL’s own product page, read in December 2026.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Tour Pro 3',
      paragraphs: [
        'Check which accessories come with the case. JBL ships a USB-C to USB-C cable and a USB-C to 3.5 mm cable, along with five ear-tip sizes and a set of foam tips, and the cables are what let the case accept audio from a source.',
        'Check whether your phone supports LDAC. If it does not, the codec advantage is not there and the case, the spatial audio and the battery life become the reasons to choose these earbuds.',
      ],
    },
    keyFacts: [
      { term: 'Drivers', detail: '10.2 mm dynamic plus a balanced armature' },
      { term: 'Battery', detail: '11 hours ANC off, 8 hours ANC on' },
      { term: 'Total', detail: '44 hours with the case' },
      { term: 'Codecs', detail: 'LDAC, AAC, SBC and LE Audio' },
      { term: 'Rating', detail: 'IP55' },
      { term: 'Case', detail: '1.57-inch touchscreen, USB-C and 3.5 mm input' },
    ],
    features: [
      {
        heading: 'What the Tour Pro 3 is built around',
        title: 'A dynamic driver and a balanced armature',
        body: 'JBL pairs a 10.2 mm dynamic driver with a balanced armature, which is how it reaches a published 20 Hz to 40 kHz response and a Hi-Res Audio Wireless claim over LDAC.',
      },
      {
        heading: 'What the Tour Pro 3 is built around',
        title: 'A touchscreen case with an audio input',
        body: 'The Smart Charging Case has a 1.57-inch screen, takes USB-C or 3.5 mm audio, and supports Auracast. It is the part that adds features the earbuds cannot provide alone.',
      },
      {
        heading: 'What the Tour Pro 3 is built around',
        title: 'Battery for a long trip',
        body: 'Eleven hours with ANC off and eight with it on, 44 hours total with the case, and three hours from a ten-minute charge.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Tour Pro 3, and who should skip it',
      should: [
        'You want LDAC and a Hi-Res wireless claim from an earbud.',
        'You travel and want a case that can take a 3.5 mm seat output.',
        'You want on-case controls rather than reaching for a phone.',
      ],
      skip: [
        'You use an iPhone, where the LDAC advantage does not apply.',
        'You want a small, light case — the touchscreen adds bulk.',
        'You plan to swim or shower in them; IP55 is not an immersion rating.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Tour Pro 3',
      pros: [
        'A two-driver design with a published 20 Hz to 40 kHz response.',
        'LDAC, LE Audio and Auracast support.',
        'A case with a touchscreen and both USB-C and 3.5 mm inputs.',
        '44 hours of total playback.',
      ],
      cons: [
        'Eight hours with ANC on is average for a flagship pair.',
        'The case is the heaviest part of the package at 71.8 g.',
        'IP55 rather than an immersion rating.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Tour Pro 3',
      paragraphs: [
        'Decide whether you want the case features or just the sound. The touchscreen, the Auracast transmitter and the audio input are the reasons this pair costs more than a simpler LDAC earbud, and they are all in the case.',
        'Then check your phone’s codec support. Without LDAC the earbuds still work well, but the Hi-Res claim is not in play, and the money is being spent on the case and the spatial audio.',
      ],
    },
    faqs: [
      {
        question: 'Do the JBL Tour Pro 3 support LDAC?',
        answer: 'Yes. JBL lists LDAC alongside AAC, SBC and LE Audio, and describes the pair as Hi-Res Audio Wireless capable over LDAC.',
      },
      {
        question: 'How long is the Tour Pro 3 battery life with ANC on?',
        answer: 'Eight hours on the earbuds and 44 hours in total with the case, against 11 hours per charge with ANC off.',
      },
      {
        question: 'What is the touchscreen on the case for?',
        answer: 'The 1.57-inch Smart Charging Case screen handles controls and settings, and the case also takes USB-C or 3.5 mm audio and supports Auracast.',
      },
      {
        question: 'Are the Tour Pro 3 waterproof?',
        answer: 'They are IP55, which covers dust and splashes. That is not a rating for swimming or showering.',
      },
    ],
    links: [
      {
        label: 'JBL Live Beam 3',
        description: 'The cheaper JBL pair with a touchscreen case and longer per-charge battery.',
        href: '/quick-look/jbl-live-beam-3',
      },
      {
        label: 'Technics EAH-AZ100',
        description: 'Another LDAC pair, with Dolby Atmos head tracking and multipoint to three devices.',
        href: '/quick-look/technics-eah-az100',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'jabra-elite-10-gen-2': {
    productName: 'Jabra Elite 10 Gen 2',
    heading: 'Jabra Elite 10 Gen 2 specs, features and buying guide',
    lead: 'The Jabra Elite 10 Gen 2 are semi-open earbuds with 10 mm speakers, six microphones and Jabra Advanced ANC, sold with a smart charging case that doubles as a USB-C and 3.5 mm audio transmitter. They suit commuters and call-heavy days rather than workouts.',
    overview: [
      'The 10 mm speakers are the largest in Jabra’s current line, and the semi-open fit aims at comfort over a long day rather than maximum isolation. Cancellation is Jabra Advanced ANC, and Natural HearThrough lets the room back in without removing a bud.',
      'The case is the unusual part. It carries a USB-C connection and a 3.5 mm input, so it can take audio from a plane seat or a laptop and feed it to the earbuds in LE Audio with LC3, which is also how Dolby Atmos from any source reaches them. The earbuds themselves list AAC and SBC.',
      'Battery figures depend on cancellation: 8 hours with ANC off and 36 with the case, or 6 and 27 hours with ANC on. Jabra’s technical sheet is the source for every number here, and the durable build is IP57 on the earbuds.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Elite 10 Gen 2',
      paragraphs: [
        'Check the bundle against Jabra’s list: earbuds, charging case, a USB-C to USB-C and 3.5 mm cable, four EarGel sizes and the warranty leaflet. The cable matters because it is how the case acts as a transmitter.',
        'Check that the listing is the Gen 2. Jabra sells an original Elite 10 with different case electronics, and the two look similar in a photo; the generation is in the title.',
      ],
    },
    keyFacts: [
      { term: 'Speakers', detail: '10 mm, semi-open fit' },
      { term: 'Battery', detail: '8 hours ANC off, 6 hours ANC on' },
      { term: 'With the case', detail: '36 hours ANC off, 27 hours ANC on' },
      { term: 'Rating', detail: 'IP57 earbuds' },
      { term: 'Microphones', detail: 'Six' },
      { term: 'Codecs', detail: 'AAC and SBC; LC3 via the smart case' },
    ],
    features: [
      {
        heading: 'What the Elite 10 Gen 2 is built around',
        title: 'A case that is also an audio transmitter',
        body: 'The smart case takes USB-C or 3.5 mm audio and sends it to the earbuds over LE Audio and LC3, which is also how Dolby Atmos with head tracking works from sources that do not support it natively.',
      },
      {
        heading: 'What the Elite 10 Gen 2 is built around',
        title: 'Semi-open 10 mm speakers',
        body: 'The largest speakers in Jabra’s line sit in a semi-open housing: comfortable for long wear, less isolating than a sealed design, and paired with Advanced ANC to fill the gap.',
      },
      {
        heading: 'What the Elite 10 Gen 2 is built around',
        title: 'Call hardware and a rugged rating',
        body: 'Six microphones handle calls, and the earbuds are IP57, so sweat and rain are within the stated spec.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Elite 10 Gen 2, and who should skip it',
      should: [
        'You take a lot of calls and want six microphones and multipoint across up to 10 paired devices.',
        'You fly and want a case that can take a 3.5 mm seat output.',
        'You want a semi-open fit that stays comfortable for hours.',
      ],
      skip: [
        'You want LDAC or aptX: the earbud codecs are AAC and SBC.',
        'You want maximum isolation from a sealed design.',
        'You train hard in the rain and want a case that is built for it — Jabra states no case rating.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Elite 10 Gen 2',
      pros: [
        'The case works as a USB-C and 3.5 mm transmitter, which is rare.',
        'Ten paired devices and two connected at once.',
        'IP57 earbuds and Dolby Atmos with head tracking.',
        'Semi-open 10 mm speakers stay comfortable for long sessions.',
      ],
      cons: [
        'Six hours with ANC on is modest for a long flight.',
        'No LDAC or aptX.',
        'Dolby Atmos from any source depends on the case, not the earbuds.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Elite 10 Gen 2',
      paragraphs: [
        'Work out whether you need the case’s transmitter. If your phone already supports Dolby Atmos and LE Audio, the case is a convenience; if you fly and want to use the seat’s 3.5 mm socket, it is the main reason to pick this model over its rivals.',
        'Then look honestly at the battery figure with cancellation on. Six hours per charge is a normal day, not a long-haul flight, and the case is what carries you through the second half of a trip.',
      ],
    },
    faqs: [
      {
        question: 'Do the Jabra Elite 10 Gen 2 support LDAC?',
        answer: 'No. Jabra lists AAC and SBC for the earbuds, with LE Audio and LC3 available through the smart case.',
      },
      {
        question: 'How long is the Elite 10 Gen 2 battery with ANC on?',
        answer: 'Six hours on the earbuds and 27 hours with the case, according to Jabra’s technical specification sheet.',
      },
      {
        question: 'Are the Elite 10 Gen 2 waterproof?',
        answer: 'The earbuds are IP57, which covers dust and temporary immersion. Jabra does not state a rating for the charging case.',
      },
      {
        question: 'Can the Elite 10 Gen 2 plug into a plane seat?',
        answer: 'The smart case has a 3.5 mm input and a USB-C connection, and passes that audio to the earbuds over LE Audio, so a seat socket can feed them through the case.',
      },
    ],
    links: [
      {
        label: 'Jabra Elite 8 Active Gen 2',
        description: 'The rugged, IP68 alternative for training.',
        href: '/quick-look/jabra-elite-8-active-gen-2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'jabra-elite-8-active-gen-2': {
    productName: 'Jabra Elite 8 Active Gen 2',
    heading: 'Jabra Elite 8 Active Gen 2 specs, features and buying guide',
    lead: 'The Jabra Elite 8 Active Gen 2 are workout earbuds with 6 mm speakers, adaptive hybrid noise cancellation and an IP68 rating on the buds, backed by a MIL-STD-810H durability claim. They are the pair to buy if sweat, rain and a dropped case are part of your week.',
    overview: [
      'Durability is the design brief. The earbuds are IP68 and the case is IP54, and Jabra claims MIL-STD-810H testing, which is the standard used for military equipment rather than a marketing label. The ShakeGrip coating is there to keep the buds seated when the ears are wet.',
      'The audio hardware is smaller than the Elite 10: 6 mm speakers rather than 10 mm, in a sealed design with Adaptive Hybrid ANC and HearThrough. Six microphones handle calls, and multipoint is supported.',
      'Battery life is the other reason to choose them: 14 hours with ANC off, 8 with it on, and 56 or 32 hours with the case. Every figure comes from Jabra’s own technical specification sheet, read in December 2026.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Elite 8 Active Gen 2',
      paragraphs: [
        'Check the rating you actually need. IP68 on the earbuds is a genuine step above splash resistance, but the case is only IP54, so it is the part that needs looking after in a gym bag.',
        'Check the tip sizes in the box: Jabra ships three EarGel sizes with this model and four with the Elite 10, so a buyer who needs the largest or smallest seal has less choice here.',
      ],
    },
    keyFacts: [
      { term: 'Speakers', detail: '6 mm' },
      { term: 'Battery', detail: '14 hours ANC off, 8 hours ANC on' },
      { term: 'With the case', detail: '56 hours ANC off, 32 hours ANC on' },
      { term: 'Rating', detail: 'IP68 buds, IP54 case' },
      { term: 'Durability', detail: 'MIL-STD-810H' },
      { term: 'Microphones', detail: 'Six' },
    ],
    features: [
      {
        heading: 'What the Elite 8 Active Gen 2 is built around',
        title: 'An IP68 rating and MIL-STD-810H testing',
        body: 'The earbuds are rated IP68 and Jabra states MIL-STD-810H durability, while the case stays at IP54, which is splash resistance rather than immersion protection.',
      },
      {
        heading: 'What the Elite 8 Active Gen 2 is built around',
        title: 'Battery life for a week of training',
        body: 'Fourteen hours per charge with ANC off, eight with it on, and 56 or 32 hours with the case. Five minutes gives an hour of playback.',
      },
      {
        heading: 'What the Elite 8 Active Gen 2 is built around',
        title: 'Adaptive hybrid ANC in a sealed fit',
        body: 'A 6 mm sealed design with Adaptive Hybrid ANC and HearThrough, which seals better than a semi-open bud and gives up some of its comfort over long sessions.',
      },
    ],
    buyers: {
      heading: 'Who should buy the Elite 8 Active Gen 2, and who should skip it',
      should: [
        'You train hard, sweat heavily and want buds rated for immersion.',
        'You want long battery life between charges.',
        'You want ANC from a sealed fit rather than a semi-open one.',
      ],
      skip: [
        'You want the biggest drivers and the smart case — that is the Elite 10 Gen 2.',
        'You want LDAC or aptX; the codecs here are AAC and SBC.',
        'You need the charging case to be waterproof as well.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the Elite 8 Active Gen 2',
      pros: [
        'IP68 earbuds and a MIL-STD-810H claim behind the build.',
        '14 hours per charge with ANC off.',
        'Up to 32 hours of ANC listening with the case.',
        'Six microphones and multipoint.',
      ],
      cons: [
        'The case is only IP54.',
        '6 mm speakers are smaller than the Elite 10 Gen 2’s 10 mm units.',
        'Sealed tips can feel tight over a long day.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the Elite 8 Active Gen 2',
      paragraphs: [
        'Pick these for the rating, not the numbers. If your headphones live in a gym bag and end up wet, IP68 on the buds is the specification that matters most in this class.',
        'If instead you mostly sit on calls and flights, the Elite 10 Gen 2 is the better fit: larger speakers, a smarter case and a semi-open shape that is easier to wear for hours.',
      ],
    },
    faqs: [
      {
        question: 'Are the Jabra Elite 8 Active Gen 2 waterproof?',
        answer: 'The earbuds are IP68, which covers dust and immersion in water. The charging case is IP54, so it is splash-resistant only.',
      },
      {
        question: 'How long do the Elite 8 Active Gen 2 last with ANC on?',
        answer: 'Eight hours on the earbuds and 32 hours with the case, according to Jabra’s technical specification sheet.',
      },
      {
        question: 'Do the Elite 8 Active Gen 2 support LDAC?',
        answer: 'No. Jabra lists AAC and SBC for the earbuds, with LC3 available through the smart case.',
      },
      {
        question: 'What is MIL-STD-810H?',
        answer: 'It is a US military test standard for environmental durability, and Jabra states that this model has been tested to it. It is not a warranty against damage.',
      },
    ],
    links: [
      {
        label: 'Jabra Elite 10 Gen 2',
        description: 'Larger speakers and a case that works as an audio transmitter.',
        href: '/quick-look/jabra-elite-10-gen-2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'shokz-openrun-pro-2': {
    productName: 'Shokz OpenRun Pro 2',
    heading: 'Shokz OpenRun Pro 2 specs, features and buying guide',
    lead: 'The Shokz OpenRun Pro 2 is an open-ear sports headphone that sits on the bone in front of the ear instead of inside it, and this version adds a second driver that moves air as well. It is for runners and cyclists who need to hear traffic, not for anyone who wants a quiet plane.',
    overview: [
      'The change in this model is the DualPitch arrangement: a bone-conduction driver carries the detail, and a decoupled air-conduction driver adds the low end that bone conduction alone struggles with. Shokz also keeps a Classic mode that switches back to the bone-conduction driver by itself, which is useful when you want the older, more private sound.',
      'The rest is built for sport. It weighs 30.3 g, is rated IP55 for sweat and rain, runs up to 12 hours and gets 2.5 hours of music from a five-minute charge. The ears stay open, so there is no noise cancellation and no transparency mode, because nothing is blocking them in the first place.',
      'Every figure here comes from Shokz’s own product page and specification sheet. We have not tested the headphone, so the notes on sound describe the design rather than a measurement.',
    ],
    priceSection: {
      heading: 'What to check before you buy the OpenRun Pro 2',
      paragraphs: [
        'Check whether you are looking at the standard model or the Mini: Shokz sells an S821 Mini with a smaller band for narrower heads, and the listings look almost identical apart from the size in the name.',
        'Check the rating against how you train. IP55 covers sweat and rain, not swimming and not a shower, so a pool session is outside what Shokz states for this headphone.',
      ],
    },
    keyFacts: [
      { term: 'Design', detail: 'Open-ear, bone conduction plus air conduction' },
      { term: 'Playback', detail: 'Up to 12 hours' },
      { term: 'Weight', detail: '30.3 g, plus or minus 0.5 g' },
      { term: 'Rating', detail: 'IP55' },
      { term: 'Bluetooth', detail: 'Version 5.3 with multipoint' },
      { term: 'Codec', detail: 'SBC' },
    ],
    features: [
      {
        heading: 'What the OpenRun Pro 2 is built around',
        title: 'Two drivers instead of one',
        body: 'The DualPitch design pairs a bone-conduction driver with a decoupled air-conduction driver, and Shokz keeps a Classic mode that falls back to the bone-conduction driver alone.',
      },
      {
        heading: 'What the OpenRun Pro 2 is built around',
        title: 'An open ear by design',
        body: 'Nothing enters the ear canal, so traffic, a coach and a running partner stay audible. The trade is that there is no noise cancellation and no transparency mode, because the ears are never closed.',
      },
      {
        heading: 'What the OpenRun Pro 2 is built around',
        title: 'Sport-length battery and a fast top-up',
        body: 'Up to 12 hours on a charge, 60 minutes for a full one and 2.5 hours of music from five minutes on USB-C.',
      },
    ],
    buyers: {
      heading: 'Who should buy the OpenRun Pro 2, and who should skip it',
      should: [
        'You run, ride or walk on roads and want your ears open.',
        'You want a headphone that stays put without pressing into the ear canal.',
        'You need sweat and rain resistance rather than full waterproofing.',
      ],
      skip: [
        'You want noise cancellation for a flight, a train or a noisy office.',
        'You swim or shower with your headphones.',
        'You want aptX or LDAC — the codec is SBC only.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the OpenRun Pro 2',
      pros: [
        'The ears stay open, which is the whole point outdoors.',
        'DualPitch adds low end that bone conduction alone does not deliver.',
        'Up to 12 hours, with 2.5 hours from a five-minute charge.',
        '30.3 g, and IP55 for sweat and rain.',
      ],
      cons: [
        'No noise cancellation and no transparency mode.',
        'IP55 is not a swimming or showering rating.',
        'SBC is the only codec listed.',
        'Bone conduction leaks some sound to people standing close by, which the maker acknowledges by offering the Classic mode.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the OpenRun Pro 2',
      paragraphs: [
        'Measure the fit before you order. The band sits behind the head and around the ears, and Shokz publishes a Mini version for a reason: the wrong size is the difference between a headphone you forget and one that bounces.',
        'Try the Classic mode before deciding the headphone is too quiet outdoors. The air-conduction driver is the part that adds weight to the sound, and switching it off is also the way to keep the audio more private on a quiet street.',
      ],
    },
    faqs: [
      {
        question: 'Does the OpenRun Pro 2 have noise cancellation?',
        answer: 'No. The design leaves the ear canal open and Shokz lists no noise cancellation and no transparency mode.',
      },
      {
        question: 'Can you swim in the OpenRun Pro 2?',
        answer: 'Shokz rates it IP55, which covers sweat and rain. That is not a swimming or showering rating.',
      },
      {
        question: 'How long does the OpenRun Pro 2 take to charge?',
        answer: 'About 60 minutes for a full charge, or five minutes for 2.5 hours of music.',
      },
      {
        question: 'Does bone conduction leak sound to other people?',
        answer: 'Some sound is audible to anyone standing very close. The Classic mode, which uses the bone-conduction driver alone, is the mode that reduces how much of the music escapes.',
      },
    ],
    links: [
      {
        label: 'Shokz OpenFit 2',
        description: 'The same open-ear idea as true wireless earbuds with a charging case.',
        href: '/quick-look/shokz-openfit-2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'shokz-openfit-2': {
    productName: 'Shokz OpenFit 2',
    heading: 'Shokz OpenFit 2 specs, features and buying guide',
    lead: 'The Shokz OpenFit 2 is a pair of open-ear true wireless earbuds that hook over the ear and rest outside the canal instead of sealing inside it. With 11 hours per charge, 48 hours with the case and an IP55 rating, they suit all-day wear and training where you still want to hear the room.',
    overview: [
      'OpenFit 2 uses Shokz’s DualBoost arrangement: an 11 by 21 mm dynamic driver for the low end, plus a separate high-frequency unit, both aimed at an ear that is not sealed. That is a different acoustic problem from a sealed earbud, and it is why the buds are shaped as hooks rather than plugs.',
      'The practical side is generous. Each earbud weighs 9.4 g, runs 11 hours, and the case takes the total to 48 hours. Ten minutes in the case gives two hours of playback. The buds are IP55 and the case is not rated waterproof, so the case stays out of the rain even when the buds do not have to.',
      'The specifications here come from Shokz’s own pages. The US product page does not list codecs, so the SBC and AAC line comes from Shokz’s regional specification sheet, and this page says so rather than guessing.',
    ],
    priceSection: {
      heading: 'What to check before you buy the OpenFit 2',
      paragraphs: [
        'Check which model the listing sells. Shokz also sells an OpenFit 2+, and Dolby Audio and wireless charging belong to that model rather than this one, so a listing that advertises either is describing a different product.',
        'Check what you expect from the fit. These hook over the ear and sit outside the canal, which is comfortable for long wear and useless for blocking noise: there is no ANC here.',
      ],
    },
    keyFacts: [
      { term: 'Design', detail: 'Open-ear true wireless, hooks over the ear' },
      { term: 'Driver', detail: '11 by 21 mm dynamic driver plus a high-frequency unit' },
      { term: 'Battery', detail: '11 hours, 48 hours with the case' },
      { term: 'Weight', detail: '9.4 g per earbud' },
      { term: 'Rating', detail: 'IP55 earbuds; case not waterproof' },
      { term: 'Bluetooth', detail: 'Version 5.4 with multipoint' },
    ],
    features: [
      {
        heading: 'What the OpenFit 2 is built around',
        title: 'A dual-driver open-ear design',
        body: 'An 11 by 21 mm dynamic driver handles the low end while a separate high-frequency unit covers the rest, and neither seals the ear canal.',
      },
      {
        heading: 'What the OpenFit 2 is built around',
        title: 'Battery that covers a week of commutes',
        body: 'Eleven hours in the buds and 48 hours with the case, with a ten-minute top-up giving two hours. The earbuds charge inside the case over USB-C.',
      },
      {
        heading: 'What the OpenFit 2 is built around',
        title: 'Buttons, not touch panels',
        body: 'Each earbud carries a physical multifunction button, which is easier to use with wet or gloved fingers than a touch surface.',
      },
    ],
    buyers: {
      heading: 'Who should buy the OpenFit 2, and who should skip it',
      should: [
        'You want open-ear earbuds for long wear without something in the canal.',
        'You want a case that carries days of playback.',
        'You want physical buttons rather than touch controls.',
      ],
      skip: [
        'You want noise cancellation for flights or an open office.',
        'You need the case to survive rain as well as the buds.',
        'You want Dolby Audio or wireless charging — those are OpenFit 2+ features.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the OpenFit 2',
      pros: [
        '11 hours per charge and 48 hours with the case.',
        'IP55 earbuds with physical buttons.',
        'Bluetooth 5.4 with multipoint.',
        'The canal stays clear, so ambient sound is never blocked.',
      ],
      cons: [
        'No ANC and no transparency mode.',
        'The case carries no waterproof rating.',
        'The US page states no codecs or frequency response, so those rows lean on the regional sheet or stay empty.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the OpenFit 2',
      paragraphs: [
        'Decide what the open ear is for. If it is for running and cycling, the hook shape and the physical buttons matter more than any spec; if it is for a quiet office, an open-ear bud deliberately lets the office in and a sealed earbud is the better tool.',
        'Check the model name against the feature you want. The OpenFit 2+ adds Dolby Audio and wireless charging, and it is easy to buy the wrong one when both listings sit on the same page.',
      ],
    },
    faqs: [
      {
        question: 'Do the Shokz OpenFit 2 have noise cancellation?',
        answer: 'No. They are open-ear earbuds that leave the canal clear, and Shokz lists no ANC or transparency mode for them.',
      },
      {
        question: 'How long do the OpenFit 2 last on a charge?',
        answer: 'Up to 11 hours on the earbuds and up to 48 hours with the charging case. Ten minutes in the case gives about two hours of playback.',
      },
      {
        question: 'Are the OpenFit 2 waterproof?',
        answer: 'The earbuds are IP55, which covers sweat and rain. Shokz states that the charging case is not waterproof.',
      },
      {
        question: 'Do the OpenFit 2 charge wirelessly?',
        answer: 'Not on this model: wireless charging and Dolby Audio are features of the OpenFit 2+.',
      },
    ],
    links: [
      {
        label: 'Shokz OpenRun Pro 2',
        description: 'A bone-conduction sports headphone for running and cycling.',
        href: '/quick-look/shokz-openrun-pro-2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'sennheiser-hd-560s': {
    productName: 'Sennheiser HD 560S',
    heading: 'Sennheiser HD 560S specs, features and buying guide',
    lead: 'The Sennheiser HD 560S is a wired, open-back headphone rated at 120 Ω, with angled transducers and a detachable 1.8 m cable. It sits between a phone-friendly headphone and a full 300 Ω desktop model, and it suits a desk listener who wants an open, uncongested sound without buying an amplifier first.',
    overview: [
      'The HD 560S is defined by two choices. The ear cups are open-back, so the drivers breathe and the sound sits further from the ears than in a closed headphone. And the load is 120 Ω, half the impedance of Sennheiser’s HD 660S2, which is why it appears on desks that use a laptop, an interface or a small amplifier rather than a separate headphone rig.',
      'Sennheiser names the angled E.A.R. transducers and the polymer-blend membrane as the engineering behind it, and rates the headphone from 6 Hz to 38,000 Hz at 110 dB (1 kHz, 1 Vrms). The cable detaches, and a 3.5 to 6.3 mm adapter is included for a bigger jack.',
      'The figures here come from Sennheiser’s own product page, read in December 2026. We do not measure headphones, so the description of sound is the design intent rather than a lab result.',
    ],
    priceSection: {
      heading: 'What to check before you buy the HD 560S',
      paragraphs: [
        'Check the source you will plug it into. A 120 Ω open-back headphone is comfortable on a laptop or an audio interface, but a phone dongle will run out of volume before it runs out of headphone. If you only listen on a phone, look at a lower-impedance model.',
        'Check that the adapter is in the box. Sennheiser includes a screw-on 6.3 mm adapter for the 3.5 mm plug, and a listing that has lost it will need a replacement before the headphone fits a desktop amplifier.',
      ],
    },
    keyFacts: [
      { term: 'Design', detail: 'Open-back, over-ear, wired' },
      { term: 'Impedance', detail: '120 Ω' },
      { term: 'Frequency response', detail: '6 Hz to 38,000 Hz' },
      { term: 'Sensitivity', detail: '110 dB (1 kHz, 1 Vrms)' },
      { term: 'Weight', detail: '280 g' },
      { term: 'Cable', detail: 'Detachable 1.8 m with a 3.5 mm plug' },
    ],
    features: [
      {
        heading: 'What the HD 560S is built around',
        title: 'Angled transducers in open-back cups',
        body: 'Sennheiser mounts the transducers at an angle inside open ear cups, and pairs them with a polymer-blend membrane. The open back means the headphone does not isolate: it is built for a quiet room.',
      },
      {
        heading: 'What the HD 560S is built around',
        title: 'A 120 Ω load',
        body: 'Half the impedance of the HD 660S2, which is the reason this model is often chosen for a laptop or an interface rather than a dedicated headphone amplifier.',
      },
      {
        heading: 'What the HD 560S is built around',
        title: 'A cable you can replace',
        body: 'The 1.8 m cable detaches at the ear cup and ends in a 3.5 mm plug, with a screw-on 6.3 mm adapter in the box.',
      },
    ],
    buyers: {
      heading: 'Who should buy the HD 560S, and who should skip it',
      should: [
        'You listen at a desk in a quiet room and want an open-back headphone.',
        'Your source is a laptop, an interface or a small amplifier rather than a phone dongle.',
        'You want a replaceable cable and a 6.3 mm adapter in the box.',
      ],
      skip: [
        'You need isolation, Bluetooth, a microphone or noise cancellation.',
        'You listen on a phone as your only source.',
        'You need a published driver diameter before buying — Sennheiser does not state one.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the HD 560S',
      pros: [
        '120 Ω is easier to drive than a 300 Ω desktop headphone.',
        'Detachable cable with a 6.3 mm adapter included.',
        'A wide published bandwidth of 6 Hz to 38,000 Hz.',
        '280 g and open-back cups that stay cooler than a closed design.',
      ],
      cons: [
        'No microphone, no Bluetooth and no noise cancellation.',
        'Open-back cups leak sound both ways.',
        'Sennheiser does not publish the driver diameter or the weight with the cable.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the HD 560S',
      paragraphs: [
        'Work out your source first. The HD 560S is the sensible Sennheiser open-back for a laptop or an interface; the HD 660S2 is the one to choose if you already own an amplifier with voltage headroom.',
        'Then decide whether the open back is acceptable. If other people share the room, or you record with a microphone nearby, a closed headphone is the better tool and this one will leak into both.',
      ],
    },
    faqs: [
      {
        question: 'Is the HD 560S easy to drive from a laptop?',
        answer: 'Sennheiser rates it at 120 Ω with 110 dB sensitivity at 1 Vrms, which is a load a laptop headphone jack can usually handle at a sensible volume. A phone dongle has less headroom.',
      },
      {
        question: 'Does the HD 560S come with a detachable cable?',
        answer: 'Yes. The 1.8 m cable detaches, and a screw-on 6.3 mm adapter is included for a larger jack.',
      },
      {
        question: 'Does the HD 560S have noise cancellation?',
        answer: 'No. It is a passive wired headphone, and its open-back cups let room noise in.',
      },
      {
        question: 'What is the HD 560S driver size?',
        answer: 'Sennheiser’s product page does not state the driver diameter, so this page leaves it out rather than quoting a figure the manufacturer does not publish.',
      },
    ],
    links: [
      {
        label: 'Sennheiser HD 660S2',
        description: 'The 300 Ω, balanced-cable step up for a dedicated amplifier.',
        href: '/quick-look/sennheiser-hd-660s2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'beyerdynamic-dt-990-pro': {
    productName: 'Beyerdynamic DT 990 PRO',
    heading: 'Beyerdynamic DT 990 PRO specs, features and buying guide',
    lead: 'The Beyerdynamic DT 990 PRO is an open-back studio headphone with replaceable velour ear pads, a long 3 m cable and a published impedance of 250 Ω in the version most listings sell. It suits a mixing desk, a home studio and anyone who wants an open, detailed headphone that a desktop amplifier can drive.',
    overview: [
      'This is a tool rather than a travel product. The ear pads are velour and replaceable, the headband is spring steel, and the cable is 3 m long because it is meant to reach across a desk or a console. Beyerdynamic lists a 250 Ω version with a coiled cable and an 80 Ω version with a straight one.',
      'The open-back cups are the other defining choice. They let the driver breathe, which is what gives this headphone its reputation for space, and they also mean it is the wrong headphone next to an open microphone, in a shared room or on a train.',
      'Specifications here are from Beyerdynamic’s own product page and technical-data table. Where the manufacturer does not state a figure — box contents, for example — this page does not supply one.',
    ],
    priceSection: {
      heading: 'What to check before you buy the DT 990 PRO',
      paragraphs: [
        'Check the impedance on the listing. Beyerdynamic publishes a 250 Ω version with a coiled 3 m cable and an 80 Ω version with a straight 3 m cable, and they are different products with different amplifier needs even though the photos look alike.',
        'Check the condition too: these are sold as studio tools, and the ear pads and headband padding are consumables that Beyerdynamic designs to be replaced. A used pair with flattened velour is still usable, but the pads are part of the sound.',
      ],
    },
    keyFacts: [
      { term: 'Design', detail: 'Open-back, over-ear, wired' },
      { term: 'Impedance', detail: '250 Ω, or 80 Ω in the other version' },
      { term: 'Frequency response', detail: '5 Hz to 35,000 Hz' },
      { term: 'Nominal SPL', detail: '96 dB' },
      { term: 'Weight', detail: '250 g without cable, 375 g with it' },
      { term: 'Cable', detail: '3 m coiled on the 250 Ω model, fixed' },
    ],
    features: [
      {
        heading: 'What the DT 990 PRO is built around',
        title: 'Open-back cups and velour pads',
        body: 'The open-back design keeps the driver ventilated and gives the headphone its sense of space. The velour ear pads are replaceable, and the spring-steel headband is built to take a working life.',
      },
      {
        heading: 'What the DT 990 PRO is built around',
        title: 'A long cable, fixed at the ear cup',
        body: 'The 250 Ω model comes with a coiled 3 m cable and the 80 Ω model with a straight 3 m cable. Neither detaches, so a damaged lead needs a repair rather than a swap.',
      },
      {
        heading: 'What the DT 990 PRO is built around',
        title: 'A 250 Ω load for desk gear',
        body: 'At 250 Ω with a nominal 96 dB, the headphone expects an amplifier or an interface. A phone jack will run out of volume long before this headphone is comfortable.',
      },
    ],
    buyers: {
      heading: 'Who should buy the DT 990 PRO, and who should skip it',
      should: [
        'You mix or listen at a desk with an audio interface or amplifier.',
        'You want a headphone with replaceable pads and a long cable.',
        'You are happy for sound to leak in both directions.',
      ],
      skip: [
        'You record with a microphone nearby — open-back cups bleed into a take.',
        'You need Bluetooth, a microphone or noise cancellation.',
        'You want a detachable cable; the lead is fixed.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the DT 990 PRO',
      pros: [
        'Replaceable velour ear pads and a spring-steel headband.',
        'A 3 m cable that reaches across a desk or console.',
        'A published 5 Hz to 35,000 Hz response.',
        'Two impedance versions, so you can match your amplifier.',
      ],
      cons: [
        'The cable is fixed and cannot be swapped.',
        'Open-back cups leak sound outwards and let room noise in.',
        '250 Ω needs a real amplifier; 96 dB nominal SPL is not a loud headphone.',
        'Beyerdynamic’s technical table does not list the box contents.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the DT 990 PRO',
      paragraphs: [
        'Match the impedance to your amplifier. If you have an interface or a headphone amplifier with a 6.35 mm output, the 250 Ω version is the natural match; the 80 Ω version exists for sources with less voltage on tap.',
        'Budget for pads at some point. They are replaceable by design and they wear: the velour flattens, and a fresh set is the difference between a comfortable headphone and a clamp on the head.',
      ],
    },
    faqs: [
      {
        question: 'Is the DT 990 PRO 250 Ω hard to drive?',
        answer: 'It needs more voltage than a phone jack provides. Beyerdynamic quotes a nominal 96 dB SPL at 250 Ω, so it belongs on an audio interface, an amplifier or a desktop output with headroom.',
      },
      {
        question: 'Does the DT 990 PRO have a detachable cable?',
        answer: 'No. The 3 m cable is fixed and enters one ear cup; only the ear pads and headband padding are made to be replaced.',
      },
      {
        question: 'Can the DT 990 PRO be used for recording vocals?',
        answer: 'It is open-back, so it leaks sound outwards into a nearby microphone. A closed-back headphone is the better choice for tracking.',
      },
      {
        question: 'What is in the box with the DT 990 PRO?',
        answer: 'Beyerdynamic’s technical-data table does not list the box contents, so this page does not make a claim about them. The known extras are the 3.5 mm plug with a screw-on 6.35 mm adapter.',
      },
    ],
    links: [
      {
        label: 'Beyerdynamic DT 770 PRO X',
        description: 'The closed-back alternative for recording and quieter rooms.',
        href: '/quick-look/beyerdynamic-dt-770-pro-x',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'beyerdynamic-dt-770-pro-x': {
    productName: 'Beyerdynamic DT 770 PRO X',
    heading: 'Beyerdynamic DT 770 PRO X specs, features and buying guide',
    lead: 'The Beyerdynamic DT 770 PRO X is a closed-back studio headphone built on the 48 Ω STELLAR.45 driver, with a 3 m cable that detaches through a lockable mini-XLR socket. It suits recording, editing and quiet-room listening where an open-back headphone would leak.',
    overview: [
      'The PRO X is the modern version of a studio standard. Beyerdynamic uses its STELLAR.45 driver at 48 Ω, which is low enough for a laptop or an interface to drive, and it rates the headphone from 5 Hz to 40,000 Hz. The cable detaches at the ear cup through a lockable 3-pin mini-XLR, which is the repair-friendly change from the older fixed cable.',
      'Closed-back cups are the reason to choose this over the DT 990 PRO. They keep sound in, which matters when a microphone is open, and they keep some room noise out, though closed-back is not the same thing as noise cancellation: there is no ANC, no Bluetooth and no microphone here.',
      'The specifications on this page come from Beyerdynamic’s own product page. This model began as a 100-year limited edition and is now sold as the standard DT 770 PRO X, so the packaging wording varies by stock.',
    ],
    priceSection: {
      heading: 'What to check before you buy the DT 770 PRO X',
      paragraphs: [
        'Check the cable in the box. Beyerdynamic ships a 3 m straight cable with a lockable mini-XLR connector and a screw-on 6.35 mm adapter, and a listing that shows a different cable is describing a different bundle.',
        'Check the model name as well. Beyerdynamic sells several DT 770 variants with different impedances and cables, and the PRO X is the one with the 48 Ω STELLAR.45 driver and the detachable lead.',
      ],
    },
    keyFacts: [
      { term: 'Design', detail: 'Closed-back, over-ear, wired' },
      { term: 'Driver', detail: 'STELLAR.45 dynamic driver, 48 Ω' },
      { term: 'Frequency response', detail: '5 Hz to 40,000 Hz' },
      { term: 'Weight', detail: '305 g without cable' },
      { term: 'Cable', detail: '3 m straight, detachable mini-XLR' },
      { term: 'Connector', detail: 'Gold-plated 3.5 mm with a screw-on 6.35 mm adapter' },
    ],
    features: [
      {
        heading: 'What the DT 770 PRO X is built around',
        title: 'The STELLAR.45 driver at 48 Ω',
        body: 'Beyerdynamic’s 48 Ω driver is the easiest of its studio drivers to drive, and the published response runs from 5 Hz to 40,000 Hz at 98 dB per mW.',
      },
      {
        heading: 'What the DT 770 PRO X is built around',
        title: 'A cable you can replace',
        body: 'The 3 m lead locks into a 3-pin mini-XLR socket at the ear cup, so a worn cable is a swap rather than a repair.',
      },
      {
        heading: 'What the DT 770 PRO X is built around',
        title: 'Closed-back cups for tracking',
        body: 'Closed ear cups keep the sound in, which makes this the better Beyerdynamic for recording with an open microphone. It is not noise cancelling.',
      },
    ],
    buyers: {
      heading: 'Who should buy the DT 770 PRO X, and who should skip it',
      should: [
        'You record or edit and need a closed headphone that does not bleed into a microphone.',
        'You want a detachable cable on a studio headphone.',
        'Your source is a laptop, an interface or a small amplifier rather than a dedicated headphone rig.',
      ],
      skip: [
        'You want active noise cancellation for a commute — this has none.',
        'You need Bluetooth or a built-in microphone.',
        'You want a short, portable cable; the lead is 3 m.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the DT 770 PRO X',
      pros: [
        'A detachable mini-XLR cable, which the older DT 770 models do not have.',
        '48 Ω is easier to drive than a 250 Ω studio headphone.',
        'A 5 Hz to 40,000 Hz published response.',
        'Closed-back cups suit recording and shared rooms.',
      ],
      cons: [
        'No noise cancellation, no Bluetooth and no microphone.',
        'The 3 m cable is long for walking around.',
        'The limited-edition branding has ended, so box wording varies between batches.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the DT 770 PRO X',
      paragraphs: [
        'Choose it for the environment, not the badge. If the headphone will sit next to an open microphone or in a shared room, the closed-back cups are the reason to pick this over the DT 990 PRO; if you only listen alone at a desk, the open-back model is the more comfortable choice for long sessions.',
        'Check the amplifier requirements before you buy either model. The 48 Ω PRO X runs from modest sources, while the 250 Ω DT 990 PRO wants an amplifier with voltage headroom.',
      ],
    },
    faqs: [
      {
        question: 'Is the DT 770 PRO X cable detachable?',
        answer: 'Yes. It connects through a lockable 3-pin mini-XLR socket at the ear cup, and the supplied cable is 3 m long with a 3.5 mm plug and a screw-on 6.35 mm adapter.',
      },
      {
        question: 'Does the DT 770 PRO X cancel noise?',
        answer: 'No. The closed-back cups reduce some surrounding sound, but Beyerdynamic lists no active noise cancellation and no Bluetooth on this model.',
      },
      {
        question: 'Can a laptop drive the DT 770 PRO X?',
        answer: 'It is rated at 48 Ω with 98 dB per mW, which is a load a laptop output can usually drive to a comfortable level. A dedicated interface gives more headroom.',
      },
      {
        question: 'Is the DT 770 PRO X still a limited edition?',
        answer: 'It began as Beyerdynamic’s 100-year limited edition; the manufacturer now sells the same model as the standard DT 770 PRO X, so packaging wording depends on the batch.',
      },
    ],
    links: [
      {
        label: 'Beyerdynamic DT 990 PRO',
        description: 'The open-back studio alternative.',
        href: '/quick-look/beyerdynamic-dt-990-pro',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'sennheiser-momentum-4-wireless': {
    productName: 'Sennheiser MOMENTUM 4 Wireless',
    heading: 'Sennheiser MOMENTUM 4 Wireless specs, features and buying guide',
    lead: 'The Sennheiser MOMENTUM 4 Wireless is a closed over-ear headphone with a 42 mm transducer, adaptive noise cancellation, a Transparency mode and up to 60 hours of playback. It suits people who want one pair for a flight, a commute and a desk, and who would rather plug in a cable than deal with a flat battery on a long day.',
    overview: [
      'The two numbers that shape ownership are 42 mm and 60 hours. The driver is the same size class as a full-size home headphone rather than a travel-sized one, and Sennheiser rates playback at up to 60 hours with noise cancellation on, measured at mid volume on an iPhone. That is a headphone you can take on a week-long trip and charge once.',
      'The rest of the package is built for travel: a carry case, a short USB-C cable, a 3.5 mm and 2.5 mm audio cable and an airplane adapter all ship in the box. The audio cable matters because the headphone also works passively, so a dead battery does not end the listening.',
      'Every figure on this page comes from Sennheiser’s own product page. We have not measured this headphone, so the notes on noise cancellation and sound are what the hardware and the maker’s published data describe, not results from our own tests.',
    ],
    priceSection: {
      heading: 'What to check before you buy the MOMENTUM 4 Wireless',
      paragraphs: [
        'Check the box contents against Sennheiser’s list: headphone, carry case, USB-C cable, 3.5/2.5 mm audio cable and airplane adapter. A listing that shows a different case or leaves out the audio cable is describing a different package from the one Sennheiser publishes.',
        'Check the source of the sound as well. aptX and aptX Adaptive need a phone or transmitter that supports them; an iPhone does not, and falls back to AAC. The headphone still works, but the codec line in the spec table is not a promise about every phone.',
        'Sennheiser lists five colourways, and the photos on a listing do not always match the finish being sold, so confirm the colour in the listing title rather than the gallery.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '42 mm dynamic transducer, closed over-ear' },
      { term: 'Playback', detail: 'Up to 60 hours with noise cancellation on, mid volume on an iPhone' },
      { term: 'Quick charge', detail: '5 minutes for up to 4 hours' },
      { term: 'Codecs', detail: 'SBC, AAC, aptX and aptX Adaptive' },
      { term: 'Impedance', detail: '470 Ω active, 60 Ω passive' },
      { term: 'Wired use', detail: 'Included 3.5 mm and 2.5 mm audio cable' },
    ],
    features: [
      {
        heading: 'What the MOMENTUM 4 Wireless is built around',
        title: 'A 42 mm transducer system',
        body: 'Sennheiser fits a full-size 42 mm dynamic driver and rates the headphone from 6 Hz to 22 kHz. Sensitivity is quoted at 106 dB SPL at 1 kHz and 0 dB FS, which is a loud headphone on modest sources.',
      },
      {
        heading: 'What the MOMENTUM 4 Wireless is built around',
        title: 'Adaptive noise cancellation and Transparency',
        body: 'Cancellation adapts to the surroundings rather than sitting at one fixed level, and the Transparency mode lets the room back in without taking the headphones off. Two MEMS microphones per side handle calls with beamforming.',
      },
      {
        heading: 'What the MOMENTUM 4 Wireless is built around',
        title: 'Battery life that outlasts a trip',
        body: 'Up to 60 hours with cancellation on, roughly two hours for a full charge and five minutes for up to four hours of playback. The charge port is USB-C, so one cable covers the headphone and a laptop.',
      },
    ],
    buyers: {
      heading: 'Who should buy the MOMENTUM 4 Wireless, and who should skip it',
      should: [
        'You want one headphone for flights, trains and an open office.',
        'You value a long battery over a folding hinge or a low weight.',
        'You sometimes listen wired, or want music to keep playing after the battery runs down.',
        'Your phone or transmitter supports aptX or aptX Adaptive and you want to use it.',
      ],
      skip: [
        'You need a water-resistant headphone for sweaty training: Sennheiser states no rating.',
        'You need a stated weight before buying — the product page does not publish one.',
        'You want the lightest possible travel case; this is a full-size over-ear design.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the MOMENTUM 4 Wireless',
      pros: [
        'Up to 60 hours of playback with cancellation on is unusually long for a travel headphone.',
        'Wired listening is supported with the cable in the box, so a flat battery is not the end of a flight.',
        'aptX Adaptive support on compatible sources.',
        'A carry case, airplane adapter and both cables ship with it.',
      ],
      cons: [
        'Sennheiser does not publish the weight, which is the figure most buyers compare first.',
        'No water- or sweat-resistance rating is stated.',
        'The best codecs need a source that supports them; iPhone owners get AAC.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the MOMENTUM 4 Wireless',
      paragraphs: [
        'Decide first whether you want the wired fallback. If you fly often, the included audio cable and airplane adapter are the two accessories that matter most, and they are the ones a third-party bundle most often drops.',
        'Then check the codec question against your own phone. If it is an iPhone, plan on AAC and judge the headphone on noise cancellation, comfort and battery rather than on aptX. If it is an Android phone with aptX Adaptive, that is the pairing where the codec line on this page pays off.',
      ],
    },
    faqs: [
      {
        question: 'Does the Sennheiser MOMENTUM 4 Wireless work without a battery?',
        answer: 'Yes. Sennheiser includes a 3.5 mm and 2.5 mm audio cable, and the headphone’s passive impedance is quoted at 60 Ω, so it can be driven from a wired source with the electronics off.',
      },
      {
        question: 'How long does the MOMENTUM 4 Wireless take to charge?',
        answer: 'Around two hours for a full charge over USB-C, or five minutes for up to four hours of playback according to Sennheiser.',
      },
      {
        question: 'Is the MOMENTUM 4 Wireless waterproof?',
        answer: 'Sennheiser’s product page states no water- or sweat-resistance rating, so it should be treated as a dry-use headphone rather than a training one.',
      },
      {
        question: 'Which Bluetooth codecs does it support?',
        answer: 'SBC, AAC, aptX and aptX Adaptive over Bluetooth 5.2. The higher-quality codecs need a source that supports them.',
      },
    ],
    links: [
      {
        label: 'Sennheiser HD 660S2',
        description: 'The wired, open-back alternative if you listen at a desk and do not need cancellation.',
        href: '/quick-look/sennheiser-hd-660s2',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'sennheiser-hd-660s2': {
    productName: 'Sennheiser HD 660S2',
    heading: 'Sennheiser HD 660S2 specs, features and buying guide',
    lead: 'The Sennheiser HD 660S2 is a wired, open-back over-ear headphone with a 38 mm driver, a 300 Ω load and two detachable 1.8 m cables, one ending in a 6.3 mm jack and one in a 4.4 mm balanced plug. It is a desk headphone for people with a dedicated amplifier, not a travel one.',
    overview: [
      'The design is deliberately old-fashioned in the parts that matter for sound and deliberately modern in the parts that matter for repairs. The drivers are open-back and the ear cups are vented, so air moves behind the diaphragm and the sound stage sits outside the head. The cables detach at the ear cups, which means a worn lead is a swap rather than a repair.',
      'The 300 Ω impedance is the figure that decides whether this headphone suits your desk. A phone or a laptop headphone jack will produce sound, but Sennheiser rates the headphone at 104 dB at 1 kHz and 1 Vrms, a sensitivity that assumes a source with voltage to spare. A dedicated amplifier or a desktop interface is the intended partner.',
      'Everything on this page is taken from Sennheiser’s own product page. We have not measured the headphone, so the description of its sound is what an open-back 38 mm driver with a vented magnet system is built to do rather than a test result.',
    ],
    priceSection: {
      heading: 'What to check before you buy the HD 660S2',
      paragraphs: [
        'Check which cable you will actually use. Sennheiser ships a 1.8 m cable with a 6.3 mm jack and a 1.8 m cable with a 4.4 mm balanced plug, and the balanced one only helps if your amplifier has a 4.4 mm output. A 6.3 to 3.5 mm adapter is in the box for smaller jacks.',
        'Check the amplifier as carefully as the headphone. The 300 Ω load and 104 dB sensitivity figure are published by the maker, and they describe a headphone that wants a real amplifier rather than a dongle.',
        'Check that the listing is the HD 660S2 and not an earlier HD 660S or HD 650. They look similar, and the model name on the listing is the only reliable difference in a gallery photo.',
      ],
    },
    keyFacts: [
      { term: 'Driver', detail: '38 mm dynamic, open-back' },
      { term: 'Impedance', detail: '300 Ω' },
      { term: 'Frequency response', detail: '8 Hz to 41,500 Hz' },
      { term: 'Sensitivity', detail: '104 dB (1 kHz, 1 Vrms)' },
      { term: 'Weight', detail: '260 g, without cable' },
      { term: 'Cables', detail: '1.8 m 6.3 mm jack and 1.8 m 4.4 mm balanced, both detachable' },
    ],
    features: [
      {
        heading: 'What the HD 660S2 is built around',
        title: 'A vented magnet system with an aluminium voice coil',
        body: 'Sennheiser names the vented magnet system and the aluminium voice coil as the parts behind the driver’s behaviour, and rates the headphone from 8 Hz to 41,500 Hz.',
      },
      {
        heading: 'What the HD 660S2 is built around',
        title: 'Two detachable cables, one of them balanced',
        body: 'A 1.8 m cable with a 6.3 mm jack and a 1.8 m cable with a 4.4 mm balanced plug are both in the box, and both detach at the ear cups. A 6.3 to 3.5 mm adapter covers smaller jacks.',
      },
      {
        heading: 'What the HD 660S2 is built around',
        title: '260 g of open-back comfort',
        body: 'The headphone weighs 260 g without its cable. Open-back ear cups keep the ears cooler than a closed design, at the cost of isolation in both directions.',
      },
    ],
    buyers: {
      heading: 'Who should buy the HD 660S2, and who should skip it',
      should: [
        'You listen at a desk and already own an amplifier or interface with headroom.',
        'You want a wired headphone with detachable cables and a balanced option.',
        'You are happy for the room to hear your music and to hear the room in return.',
      ],
      skip: [
        'You want noise cancellation, Bluetooth or a microphone: the HD 660S2 has none of them.',
        'You commute or fly with headphones — open-back cups do not isolate.',
        'You plan to drive it from a phone or laptop jack alone; the 300 Ω load is heavy for them.',
      ],
    },
    pros: {
      heading: 'Pros and cons of the HD 660S2',
      pros: [
        'Both cables detach, and one of them is a 4.4 mm balanced lead.',
        'A wide published bandwidth of 8 Hz to 41,500 Hz.',
        '260 g without cable, which is light for a full-size open-back.',
        'A 6.3 to 3.5 mm adapter and a carry pouch are included.',
      ],
      cons: [
        'No microphone, no Bluetooth and no noise cancellation.',
        'Open-back cups leak sound in both directions.',
        '300 Ω needs more amplifier than a phone or a laptop provides.',
        'Sennheiser states no colour options and no water-resistance rating.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the HD 660S2',
      paragraphs: [
        'Start with the amplifier, not the headphone. If your desk setup has a 6.3 mm output with voltage headroom, the HD 660S2 fits; if the only output is a phone dongle, the money is better spent on a headphone that a small source can drive.',
        'Then decide whether the balanced cable will ever be used. It is a genuine extra in the box, but it only matters with a 4.4 mm output, and it is not a reason on its own to change amplifiers.',
      ],
    },
    faqs: [
      {
        question: 'Can the HD 660S2 be used with a phone?',
        answer: 'It will produce sound, but Sennheiser rates it at 300 Ω with a sensitivity of 104 dB at 1 Vrms, which is a load that a phone or laptop headphone jack struggles to drive to a comfortable level.',
      },
      {
        question: 'Does the HD 660S2 come with a balanced cable?',
        answer: 'Yes. A 1.8 m cable with a 4.4 mm balanced plug ships alongside a 1.8 m cable with a 6.3 mm jack, and both detach from the ear cups.',
      },
      {
        question: 'Does the HD 660S2 have a microphone?',
        answer: 'No. It is a passive wired headphone with no microphone, no Bluetooth and no noise cancellation.',
      },
      {
        question: 'How much does the HD 660S2 weigh?',
        answer: '260 g without the cable, according to Sennheiser’s product page.',
      },
    ],
    links: [
      {
        label: 'Sennheiser HD 560S',
        description: 'A lighter 120 Ω open-back for a smaller amplifier.',
        href: '/quick-look/sennheiser-hd-560s',
      },
      {
        label: 'Audio and wearables',
        description: 'Every headphone, earbud and wearable in the shop.',
        href: '/shop/audio-wearables',
      },
      { label: 'All Quick Look pages', description: 'Spec sheets for the rest of the catalogue.', href: '/quick-look' },
    ],
  },
  'sony-wh-1000xm5-headphones': {
    productName: 'Sony WH-1000XM5',
    heading: 'Sony WH-1000XM5 specs, features and buying guide',
    lead: 'The Sony WH-1000XM5 is an over-ear wireless noise-canceling headphone with a closed 30 mm driver, a touch-sensitive control panel and up to 30 hours of playback with noise canceling switched on. It suits commuters, long-haul flyers and anyone working in an open office who wants the room to go quiet without putting anything in their ears.',
    overview: [
      'It is one of the best-known models in Sony’s 1000X line. Sony rates the battery at up to 30 hours with noise canceling on and 40 with it off, and quotes a ten-minute quick charge for up to five hours — enough to cover a commute you forgot to plug in for.',
      'Two things are worth knowing before the rest of this page. The headset is not waterproof, so this is a desk, plane and train headphone rather than a gym one. And it does not fold: Sony stores it in the supplied carrying case.',
      'Everything below comes from Sony’s help guide and specification sheet plus the product’s own listing data. We do not run headphone measurements, so the notes on sound and cancellation are what the hardware is built to do, not results we measured.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Sony WH-1000XM5',
      paragraphs: [
        'Sony’s own help guide describes two box versions of this headset. The WH-1000XM5 ships with a carrying case and the WH-1000XM5SA with a carrying pouch, and both include the headphone cable and the USB charging cable. Check which one a listing sells before ordering.',
        'Check the seller too. This is a popular model sold in regional versions, and a listing that is vague about who is selling it has details worth settling before the money moves.',
      ],
    },
    keyFacts: [
      { term: 'Driver unit', detail: '30 mm, closed dynamic over-ear' },
      { term: 'Playback time', detail: 'Up to 30 hours with noise canceling on (AAC)' },
      { term: 'With noise canceling off', detail: 'Up to 40 hours (AAC)' },
      { term: 'Charge time', detail: 'Approx. 3.5 hours over USB-C' },
      { term: 'Weight', detail: 'Approx. 250 g (8.82 oz)' },
      { term: 'Bluetooth', detail: 'Version 5.2 — SBC, AAC and LDAC' },
      { term: 'Multipoint', detail: 'Two devices connected at once' },
      { term: 'Wired listening', detail: 'Headphone cable included' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Noise canceling that re-tunes itself',
        body: 'Sony’s listing credits the WH-1000XM5 with an Auto NC Optimizer, which adjusts the noise canceling to your surroundings and to how the headphones sit on your head. That matters more than it sounds: the seal changes when you put on glasses, a hat or a scarf, and a fixed profile gets weaker as soon as it does.',
      },
      {
        heading: 'Key features explained',
        title: 'Up to 30 hours, and a fast top-up',
        body: 'Sony rates the battery at up to 30 hours with noise canceling on and 40 with it off — manufacturer figures measured under set conditions, so your own number will differ with volume, codec and temperature. Practically, a full charge covers roughly a week of commuting.',
      },
      {
        heading: 'Key features explained',
        title: 'Touch controls on the ear cup',
        body: 'The right ear cup is a touch panel rather than a row of buttons. Per Sony’s help guide, a double tap plays and pauses, a swipe forward or back skips tracks, and a swipe up or down changes the volume. It is quick once it becomes habit; the trade-off is that a tap meant for the volume also lands when you adjust the headphones.',
      },
      {
        heading: 'Key features explained',
        title: 'Two devices, and a cable when you need one',
        body: 'Multipoint keeps the headset connected to two devices at once, so a laptop and a phone can both reach it without re-pairing. The box also includes a headphone cable, and Sony’s guide documents wired listening with the headset switched off — a flat battery does not lock you out.',
      },
    ],
    deepDive: [
      {
        heading: 'Sound and noise canceling in daily use',
        paragraphs: [
          'Sony describes noise canceling as an antiphase signal that reduces the noise around you rather than erasing it, and names the target: low-frequency sound such as engines, trains and air conditioning. The effect is easiest to notice on a bus, a plane or a subway platform, and easy to miss in a quiet room.',
          'The same page states the limit just as plainly: cancellation is “not as effective for higher frequencies, such as human voices”, so an open office loses the hum of the air handling and keeps the conversation. The Auto NC Optimizer re-tunes as your seal changes, and Adaptive Sound Control can switch to Ambient Sound Mode by itself when it detects walking or running; if cancellation seems to fade, Sony’s remedy is to turn that off and enable cancellation by hand.',
        ],
      },
      {
        heading: 'Calls, microphones and multipoint',
        paragraphs: [
          'Each ear cup holds internal and external noise-canceling microphones plus voice pickup microphones, which feed the cancellation and carry your voice on calls and in Speak-to-Chat. Sony describes them as omnidirectional, so there is nothing to swing into place before you talk.',
          'With “Connect to 2 devices simultaneously” on, multipoint holds two connections and plays from one at a time: music pauses when a call arrives on either, and moving audio across means stopping playback on one and starting it on the other. Add a third device and the connection to whichever played last is kept, the other is dropped.',
        ],
      },
      {
        heading: 'Fit, comfort and design',
        paragraphs: [
          ' Sony lists the headset at about 250 g (8.82 oz), and the ear cups ride on sliders so they sit around the ear rather than pressing on it.',
          'The design does not fold. Sony’s storage instruction is to put it in the supplied carrying case, which has a divider and a holder that keep the two cables apart. Sony also states the headset is not waterproof and warns that charging it while wet can cause a malfunction.',
        ],
      },
      {
        heading: 'Battery and charging in real use',
        paragraphs: [
          'Sony publishes listening time by codec, and the spread is worth knowing. With AAC — what an iPhone or a Mac sends — the guide lists up to 30 hours with noise canceling on and 40 with it off; on LDAC, up to 26 and 36; SBC sits between at 28 and 38. Ambient Sound Mode is listed at the cancellation-on figure, and wired listening with the headset switched on at 28 hours with cancellation, 38 without.',
          'Three minutes on the charger is quoted at about an hour of playback, ten minutes at about five hours, and a USB Power Delivery adapter rated 9 V / 2.3 A or more takes the three-minute figure to roughly three hours. A full charge takes about three and a half. It cannot play while charging — Sony states operations, Bluetooth playback included, are unavailable on charge — and plugging in switches it off. Charging happens between 5 °C and 35 °C (41–95 °F); an adapter rated at least 1.5 A is recommended, and a USB hub is the one case Sony warns may not charge properly.',
        ],
        table: {
          head: ['Listening time, per Sony', 'Noise canceling on', 'Noise canceling off'],
          rows: [
            ['AAC (iPhone, most laptops)', 'Up to 30 hours', 'Up to 40 hours'],
            ['LDAC (Android, high-resolution)', 'Up to 26 hours', 'Up to 36 hours'],
            ['SBC', 'Up to 28 hours', 'Up to 38 hours'],
            ['Headphone cable, headset switched on', 'Up to 28 hours', 'Up to 38 hours'],
          ],
        },
      },
      {
        heading: 'The Sony Headphones Connect app and what it adds',
        paragraphs: [
          'The app carries the settings the buttons cannot reach: the equalizer, the cancellation and Ambient Sound Mode controls, Adaptive Sound Control, Speak-to-Chat, DSEE Extreme, the 360 Reality Audio setup, a display of the codec in use, and the multipoint switch. Firmware reaches the headset through it too.',
          'What the guide does not document matters just as much. The codecs are SBC, AAC and LDAC and the profiles A2DP, AVRCP, HFP and HSP, with nothing beyond that list; Windows gets Swift Pair on version 1803 or later, and no Google Fast Pair support is documented; and no codec limitation for multipoint is stated.',
        ],
      },
      {
        heading: 'How the Sony WH-1000XM5 compares',
        paragraphs: [
          'Three headphones come up most often next to this one. Everything in the table is what each maker publishes about its own product, not a verdict — which one fits depends on your phone, your ears and how you travel.',
        ],
        table: {
          head: [
            'Spec, as published',
            'Sony WH-1000XM5',
            'Sony WH-1000XM4',
            'Bose QuietComfort Ultra (2nd Gen)',
            'Apple AirPods Max 2',
          ],
          rows: [
            ['Weight', 'Approx. 250 g', 'Not stated on the pages checked', '0.583 lb (about 264 g)', '386.2 g'],
            [
              'Battery, cancellation on',
              'Up to 30 h (AAC) / 26 h (LDAC)',
              'Up to 30 h (AAC)',
              'Up to 30 h; 23 h with Immersive Audio',
              'Up to 20 h',
            ],
            ['Battery, cancellation off', 'Up to 40 h (AAC) / 36 h (LDAC)', 'Up to 38 h (AAC)', 'Up to 45 h', 'Not stated'],
            ['Quick charge', '3 min → up to 1 h; 10 min → up to 5 h', '10 min → up to 5 h', '15 min → up to 3 h', '5 min → about 1.5 h'],
            ['Charging port', 'USB Type-C', 'USB Type-C', 'USB-C', 'USB-C'],
            ['Bluetooth', 'Version 5.2', 'Not stated on the pages checked', 'Version 5.4', 'Version 5.3'],
            ['Codecs', 'SBC, AAC, LDAC', 'SBC, AAC, LDAC', 'SBC, AAC, aptX Adaptive', 'Not stated'],
            ['Folds', 'No folding step in Sony’s guide; stored in its case', 'Yes — Sony’s guide folds it flat', 'Bose describes a foldable design', 'Not stated'],
            ['Carry case', 'Carrying case (the XM5SA ships a pouch)', 'Supplied carrying case', 'Carry case', 'Smart Case'],
            ['Devices at once', 'Two (multipoint)', 'Two (multipoint)', 'Two (multipoint)', 'Not stated'],
            ['Companion app', 'Sony | Headphones Connect', 'Sony | Headphones Connect', 'Bose app', 'Not stated'],
          ],
        },
        subsections: [
          {
            heading: 'Against the Sony WH-1000XM4',
            paragraphs: [
              'The clearest published difference is how they travel: the XM4 folds flat and the XM5 is stored in its case. Cancellation-on battery is the same on both at up to 30 hours with AAC, the XM4 is listed at up to 38 hours with cancellation off against the XM5’s 40, and it charges in about three hours against three and a half. Both quote ten minutes for up to five hours and list LDAC.',
            ],
          },
          {
            heading: 'Against the Bose QuietComfort Ultra Headphones',
            paragraphs: [
              'Bose lists its current model at 0.583 lb — about 264 g — against Sony’s 250 g, with up to 30 hours in Quiet and Aware Mode, 23 with Immersive Audio on and up to 45 with cancellation off. Bose quotes three hours for a full charge and fifteen minutes for three hours of play, lists aptX Adaptive where Sony lists LDAC, says the design folds, and calls its case a carry case.',
            ],
          },
          {
            heading: 'Against the Apple AirPods Max',
            paragraphs: [
              'Apple’s specification page describes the AirPods Max 2: 386.2 g, up to 20 hours with Active Noise Cancellation on, nine microphones, charging over USB-C and five minutes for around an hour and a half of listening. Apple lists Active Noise Cancellation, Transparency mode and Adaptive Audio, but states no codec list, no device count and no companion app.',
            ],
          },
        ],
      },
      {
        heading: 'Common problems and fixes from Sony’s help guide',
        paragraphs: [
          'Sony maintains a troubleshooting section for this exact model. These are its own steps; anything it leaves undocumented is left out.',
        ],
        subsections: [
          {
            heading: 'Pairing a second device, and pairing that fails',
            paragraphs: [
              'Hold power for about five seconds — the indicator flashes blue twice and the voice prompt says “Pairing” — then choose WH-1000XM5 and enter 0000 if asked. If the device never sees it: move within about a metre, delete the old pairing record, restart the device, reset the headset, then initialize and pair again.',
            ],
          },
          {
            heading: 'Reset compared with initialize',
            paragraphs: [
              'A reset keeps your settings and pairings: connect the supplied USB Type-C cable to a power outlet and hold power and NC/AMB together. Initializing wipes them: with the headset off and unplugged, hold both buttons for about seven seconds until the blue indicator flashes four times, then pair every device again.',
            ],
          },
          {
            heading: 'A firmware update that will not finish',
            paragraphs: [
              'Updates run through the app, and a stalled one is usually environmental: close other apps, charge both devices, keep them close, avoid wireless LAN and other Bluetooth devices, turn off power saving, and disconnect other Bluetooth devices such as a watch.',
            ],
          },
          {
            heading: 'Sound that skips or drops out',
            paragraphs: [
              'Set playback quality to “Priority on stable connection” first, then remove obstacles, move away from wireless LAN and crowd interference, close background apps, reconnect, turn Service Link off and reset. A brief pause when Adaptive Sound Control changes state is documented as normal.',
            ],
          },
          {
            heading: 'No sound, one side quiet, or a headset that will not switch on',
            paragraphs: [
              'Check that music runs over A2DP and calls over HFP or HSP, check the multipoint toggle, exit Speak-to-Chat, restart the device, then reset and finally initialize. A headset that will not turn on is often charging: it cannot power up with the cable connected, so unplug it first.',
            ],
          },
        ],
      },
      {
        heading: 'Care, ear pads and accessories',
        paragraphs: [
          'Cleaning is short: a soft dry cloth, or one dampened with diluted neutral detergent and wrung out well for a real build-up. Thinner, benzene and alcohol damage the finish, so no alcohol wipes on the ear cups.',
          'The ear pads are the wear item. Sony notes they can deteriorate with long-term use and storage, but documents no way to detach or fit them and lists no replacement pads, so this page cannot give you a part number — Sony support is the documented route.',
          'The box holds the headset, a headphone cable about 1.2 m long, a USB Type-C cable (USB-A to USB-C) about 20 cm long, and the carrying case. Sony’s storage note is to switch the headset off before it goes in a bag, because wearing detection can otherwise react to the movement.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Sony WH-1000XM5, and who should skip it',
      should: [
        'Commuters and frequent flyers who want engine and train noise pushed down without wearing earbuds.',
        'Open-office workers who need to drop into focus without moving desks.',
        'Anyone on a lot of calls: the microphones are built in, so there is nothing to unfold first.',
        'People juggling a laptop and a phone, because multipoint holds both connections at once.',
      ],
      skip: [
        'Anyone who trains or runs in them — Sony states the headset is not waterproof.',
        'People who need a headphone that folds into a coat pocket — this one travels in its case.',
      ],
    },
    useCases: [
      {
        heading: 'Which WH-1000XM5 buyer are you?',
        cards: [
          {
            title: 'Commuters and subway riders',
            body: 'The cancellation is built for steady low-frequency noise, so trains, buses and station ventilation are where it works best, while announcements still come through. If a crowded platform makes playback stutter, Sony’s own fix is the stable-connection setting in the app.',
          },
          {
            title: 'Remote workers and call-heavy days',
            body: 'Ambient Sound Mode keeps the room audible without taking the headset off, Speak-to-Chat pauses playback when you talk, and the built-in microphones mean nothing has to unfold before a call. Multipoint holds the laptop and the phone at once.',
          },
          {
            title: 'Frequent flyers',
            body: 'The wired mode is the part that matters in the air: connect the supplied cable, switch the headset on, and cancellation keeps working where Bluetooth is restricted. A full top-up takes about three and a half hours.',
          },
          {
            title: 'Gamers and high-resolution listeners',
            body: 'Sony documents no low-latency or gaming mode for this model, so treat it as a music and call headphone. For high-resolution listening take the wired route: with the cable connected and the headset on, Sony lists a 4 Hz–40,000 Hz frequency response (JEITA), and over Bluetooth, LDAC at up to 990 kbps.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Sony WH-1000XM5 pros and cons',
      pros: [
        'Up to 30 hours with noise canceling on, up to 40 hours with it off',
        'Ten-minute quick charge for up to five hours, per Sony',
        'Auto NC Optimizer re-tunes as your seal changes',
        'Multipoint keeps two devices connected at once',
        'Touch controls and a cable for wired listening',
      ],
      cons: [
        'Not waterproof, and Sony warns against charging it while wet',
        'Does not fold down, so it travels in its case rather than a pocket',
        'The touch panel reacts when you adjust the headphones',
        'Battery figures are Sony’s own ratings, not independent measurements',
      ],
    },
    buyingTips: {
      heading: 'Buying the Sony WH-1000XM5 in the US',
      paragraphs: [
        'Fit comes before specs. The cancellation is calibrated against the seal the ear cups make, so how they sit on your head — and whether glasses, a hat or a scarf are in the way — changes the result more than any number on this page. That makes the return terms on the listing worth a look, because a pair that will not seal on you is the one thing this page cannot predict.',
        'Charging gear is the other practical detail: an adapter rated at least 1.5 A, and USB Power Delivery at 9 V / 2.3 A or more if you want the three-minute top-up at full speed. Plug straight into the adapter, not a hub.',
      ],
    },
    faqs: [
      {
        question: 'Is the Sony WH-1000XM5 waterproof?',
        answer:
          'No. Sony’s help guide states that the headset is not waterproof, and warns that charging it while wet with rain or sweat can cause a malfunction. Let it dry before plugging it in.',
      },
      {
        question: 'How long does the WH-1000XM5 battery last?',
        answer:
          'Sony publishes it by codec: with AAC, up to 30 hours with canceling on and 40 with it off; with LDAC, up to 26 and 36 hours.',
      },
      {
        question: 'How long does the WH-1000XM5 take to charge?',
        answer:
          'About three and a half hours over USB Type-C. Sony also quotes roughly an hour of playback after three minutes on the charger, and about five hours after ten minutes.',
      },
      {
        question: 'Can you listen to the WH-1000XM5 while it charges?',
        answer:
          'No. Sony states that headset operations, Bluetooth playback included, cannot be performed while the headset is charging, and that starting a charge switches it off.',
      },
      {
        question: 'Can the WH-1000XM5 connect to two devices at once?',
        answer:
          'Yes. With multipoint on in the app it holds two connections, plays from one at a time, and switches to whichever device starts playing or rings. Up to eight devices can be paired.',
      },
      {
        question: 'Can you use the WH-1000XM5 wired?',
        answer:
          'Yes. A headphone cable is included. Connecting it turns Bluetooth off, but canceling keeps working while the headset is switched on — which makes it usable where Bluetooth is restricted.',
      },
      {
        question: 'Which Bluetooth codecs does the WH-1000XM5 support?',
        answer:
          'SBC, AAC and LDAC over Bluetooth 5.2, with A2DP, AVRCP, HFP and HSP as the profiles. LDAC needs a compatible source such as a recent Android phone, and the app shows which codec is in use.',
      },
      {
        question: 'Does the WH-1000XM5 noise canceling block voices?',
        answer:
          'Not well, and Sony says so: it works mainly on low-frequency noise such as engines and air conditioning and is “not as effective for higher frequencies, such as human voices”, so conversation comes through.',
      },
      {
        question: 'Does the Sony WH-1000XM5 fold?',
        answer:
          'No folding step appears in Sony’s help guide. It is stored in the supplied carrying case, which has a divider and a cable holder; the WH-1000XM5SA ships a pouch instead.',
      },
      {
        question: 'How do you reset the Sony WH-1000XM5?',
        answer:
          'A reset keeps your settings and pairings: connect the supplied USB Type-C cable to a power outlet and hold power and NC/AMB together. Initializing erases them — with the headset off and unplugged, hold both buttons for about seven seconds until the blue indicator flashes four times.',
      },
    ],
    links: [
      {
        label: 'Apple AirPods Max 2',
        description: 'Apple’s over-ear pair with an H2 chip in each ear cup and lossless audio over USB-C.',
        href: '/quick-look/apple-airpods-max-2',
      },
      {
        label: 'Sennheiser MOMENTUM 4 Wireless',
        description: 'Sennheiser’s over-ear travel pair with adaptive ANC and up to 60 hours of playback.',
        href: '/quick-look/sennheiser-momentum-4-wireless',
      },
      {
        label: 'Audio & wearables',
        href: '/shop/audio-wearables',
        description: 'Every headphone, earbud and wearable the store carries.',
      },
      {
        label: 'Full product listing',
        href: '/product/sony-wh-1000xm5-headphones',
        description: 'The shop page for this headphone, with current price on Amazon.',
      },
      {
        label: 'Today’s deals',
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'apple-airpods-pro-3': {
    productName: 'AirPods Pro 3',
    heading: 'Apple AirPods Pro 3 specs, features and buying guide',
    lead: "The AirPods Pro 3 is Apple's third-generation in-ear headphone, built around the H2 chip with active noise cancellation, a heart-rate sensor for workouts and a set of hearing health tools. It suits anyone who wants one small earbud for commuting, calls and training, and who already carries an iPhone.",
    overview: [
      'Apple sells it as a single product rather than a family: one model with the USB-C MagSafe charging case, five sizes of silicone ear tip and no wired version. What separates it from earlier AirPods Pro models is the heart-rate sensor, the hearing health tools and, in Apple\u2019s own comparison, up to twice the noise reduction of AirPods Pro 2.',
      "Two limits are worth knowing before the feature list. Apple states that the earbuds are not waterproof or sweatproof \u2014 the IP57 rating covers dust, sweat and splashes rather than swimming or showering \u2014 and the USB-C charge cable is listed as sold separately, so the case arrives without one.",
      "Everything on this page comes from Apple\u2019s own specification, hearing health and newsroom pages, named in the sources note below. None of it was measured by us: the battery hours and the noise-cancellation multiples are Apple\u2019s published figures, taken under set conditions.",
    ],
    priceSection: {
      heading: 'What to check before you buy the AirPods Pro 3',
      paragraphs: [
        'The hearing features are the part of this product most likely to surprise a buyer, because Apple ties them to software: the Hearing Test, Hearing Aid and Hearing Protection tools work through a paired iPhone, and Apple notes that availability can vary by region. If those tools are the reason you are buying, settle your iPhone model and its software version first.',
        'Also worth settling before ordering: whether the listing bundles a USB-C cable, since Apple lists it separately, and which ear-tip sizes are included. The seal the tips make is what the noise cancellation is calibrated against, so it is the single most important fit detail here \u2014 and the tips are the cheapest part to change if the fit is wrong.',
      ],
    },
    keyFacts: [
      { term: 'Chip', detail: 'Apple H2 headphone chip' },
      { term: 'Noise cancellation', detail: 'Apple claims up to 2x more than AirPods Pro 2' },
      { term: 'Listening time', detail: 'Up to 8 hours with noise cancellation on' },
      { term: 'With the charging case', detail: 'Up to 24 hours' },
      { term: 'Resistance', detail: 'IP57 on the earbuds and the case' },
      { term: 'Bluetooth', detail: 'Version 5.3' },
      { term: 'Ear tips', detail: 'Five sizes: XXS, XS, S, M and L' },
      { term: 'Weight', detail: '5.55 g per earbud, 43.99 g for the case' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Hearing health tools built into an earbud',
        body: 'Apple groups three features under hearing health: a Hearing Test, a Hearing Aid feature and Hearing Protection. Apple notes that availability can vary by region, and says Conversation Boost switches on automatically while the Hearing Aid feature is in use, which is a different behaviour from Conversation Awareness dipping the volume when someone speaks to you.',
      },
      {
        heading: 'Key features explained',
        title: 'A heart-rate sensor, without a watch',
        body: 'Apple lists a heart-rate sensor in each earbud for workouts, and says it can track heart rate and calories burned across up to 50 workout types in the Fitness app. That is the feature most likely to replace a watch strap for indoor training.',
      },
      {
        heading: 'Key features explained',
        title: 'Adaptive Audio and Conversation Awareness',
        body: 'Apple lists Adaptive Audio, Transparency mode, Adaptive EQ, Personalized Volume, Loud Sound Reduction, Voice Isolation and Conversation Awareness. Adaptive Audio moves between cancellation and transparency as your surroundings change, and Conversation Awareness lowers playback when you start talking to someone nearby, then restores it afterwards.',
      },
      {
        heading: 'Key features explained',
        title: 'A case that charges from more than a cable',
        body: "Apple says the USB-C MagSafe charging case takes a USB-C cable, a MagSafe charger, an Apple Watch charger or a Qi-certified charger, and that five minutes in the case is good for around an hour of listening. The case itself carries a speaker and a lanyard loop, and it is rated IP57 alongside the earbuds.",
      },
    ],
    deepDive: [
      {
        heading: 'What the hearing health features actually do',
        paragraphs: [
          'Apple presents the hearing tools as a set rather than a single feature. The Hearing Test checks your hearing through the earbuds, the Hearing Aid feature then uses the same hardware to bring the sounds around you up for people with perceived mild to moderate hearing loss, and Hearing Protection handles the opposite case by reducing loud environmental sound.',
          'Two practical consequences follow. The first is that these are software features delivered through the iPhone they are paired to, so the device and its software version matter as much as the earbuds. The second is where to expect the features: Apple states that availability can vary by region, which is worth checking before you buy for that reason alone.',
        ],
      },
      {
        heading: 'Noise cancellation, Transparency and what Apple claims',
        paragraphs: [
          "Apple frames the noise cancellation as a comparison against its own earlier products rather than a measurement: up to twice the noise reduction of AirPods Pro 2 and up to four times that of the original AirPods Pro. Those are Apple's claims about Apple hardware, and no independent number is published beside them.",
          'The modes sit on a dial rather than as separate switches. Adaptive Audio mixes cancellation and transparency as your environment changes, Transparency pipes the room back in deliberately, and Loud Sound Reduction takes the edge off sudden loud noise. Voice Isolation is the call-side feature: it works on your voice rather than on the room.',
        ],
      },
      {
        heading: 'Battery, charging and what the case adds',
        paragraphs: [
          'Apple publishes listening time by mode rather than as one headline figure, and the spread across those modes is the useful part \u2014 a workout with heart-rate sensing and a call in Transparency mode draw very different amounts of power from the same battery.',
          'The case is what makes an eight-hour earbud practical: Apple quotes up to 24 hours of listening with the case included. A five-minute stop in the case is listed at around an hour of playback, and the case can take a USB-C cable, MagSafe, an Apple Watch charger or a Qi pad \u2014 but not a spare cable from a phone, because Apple lists the USB-C cable as a separate purchase.',
        ],
        table: {
          head: ["Apple's rating by mode", 'Listening time'],
          rows: [
            ['Noise cancellation on', 'Up to 8 hours'],
            ['Spatial Audio with head tracking', 'Up to 7.5 hours'],
            ['Workouts with heart-rate sensing', 'Up to 6.5 hours'],
            ['Transparency mode with Hearing Aid', 'Up to 10 hours'],
            ['Noise cancellation on, with the charging case', 'Up to 24 hours'],
          ],
        },
      },
      {
        heading: 'Water, sweat and what IP57 covers',
        paragraphs: [
          'Apple rates both the earbuds and the charging case IP57 under the IEC 60529 standard, and explains that rating as a maximum depth of one metre for up to 30 minutes. In other words it is built for sweat, rain and a dropped earbud in a puddle, not for laps in a pool.',
          "Apple's own wording is the part to keep: it states the products are not waterproof or sweatproof, that they are not designed for swimming or showering, and that resistance is not permanent \u2014 it can diminish with wear. Apple also advises against charging them while wet, which is the one habit that actually damages them.",
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the AirPods Pro 3, and who should skip it',
      should: [
        'You already carry an iPhone: the hearing tools, Live Translation and quick pairing are all built around Apple\u2019s ecosystem.',
        'You want one small earbud for commuting, calls and training rather than three separate pairs.',
        'You want noise cancellation in an in-ear design, where the seal does more of the work than it can in an over-ear headphone.',
        'Tracking heart rate during workouts without wearing a watch is something you would genuinely use.',
      ],
      skip: [
        'You swim or shower in your earbuds: Apple states these are not waterproof or sweatproof.',
        'You need a cable in the box, because Apple lists the USB-C charge cable as sold separately.',
        'You use an Android phone, since everything Apple documents here is written around Apple devices.',
        'You would rather not think about charging: the earbuds are rated at up to 8 hours, with the case supplying the rest.',
      ],
    },
    useCases: [
      {
        heading: 'Where the AirPods Pro 3 fits',
        cards: [
          {
            title: 'Commuting and open-plan work',
            body: 'Transparency and Adaptive Audio let the room back in without taking an earbud out, and Conversation Awareness lowers the volume the moment someone speaks to you.',
          },
          {
            title: 'Running and gym sessions',
            body: 'The IP57 rating covers sweat, and Apple lists up to 6.5 hours of listening when heart-rate sensing is running during a workout. Not for the pool, in Apple\u2019s own words.',
          },
          {
            title: 'Anyone curious about their hearing',
            body: 'The Hearing Test and Hearing Aid tools run from the paired iPhone, and Apple notes that availability can vary by region \u2014 worth checking before buying for that reason alone.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Apple AirPods Pro 3 pros and cons',
      pros: [
        'Apple claims up to twice the noise reduction of AirPods Pro 2',
        'Hearing Test, Hearing Aid and Hearing Protection built in',
        'Heart-rate sensing across up to 50 workout types in the Fitness app',
        'IP57 on the earbuds and the charging case, so sweat and rain are covered',
        'Charges from USB-C, MagSafe, an Apple Watch charger or any Qi pad',
      ],
      cons: [
        'Apple states the earbuds are not waterproof or sweatproof',
        'The USB-C charge cable is not included',
        'Live Translation needs an Apple Intelligence-enabled iPhone on iOS 26 or later',
        'Hearing feature availability varies by region, per Apple',
      ],
    },
    buyingTips: {
      heading: 'Buying the AirPods Pro 3 in the US',
      paragraphs: [
        'Fit decides more here than on most earbuds. Five sizes ship in the box, from XXS to L, and the seal those tips make is what the noise cancellation works against \u2014 so if you know your ear canals are unusually narrow or wide, plan on trying sizes rather than living with whichever pair comes fitted.',
        'Then check two details on the listing itself: that it is the AirPods Pro 3 rather than an earlier generation, since the three share a family name, and whether a USB-C cable is bundled, because Apple does not put one in the box.',
      ],
    },
    faqs: [
      {
        question: 'Are the AirPods Pro 3 waterproof?',
        answer:
          'No. Apple rates the earbuds and the case IP57, which Apple explains as up to one metre of water for up to 30 minutes, and states they are not waterproof or sweatproof and are not designed for swimming or showering.',
      },
      {
        question: 'How long does the AirPods Pro 3 battery last?',
        answer:
          'Apple lists up to 8 hours with noise cancellation on, 7.5 hours with Spatial Audio and head tracking, 6.5 hours during workouts with heart-rate sensing, and 10 hours in Transparency mode using the Hearing Aid feature. With the charging case the total is up to 24 hours.',
      },
      {
        question: 'Do the AirPods Pro 3 come with a charging cable?',
        answer:
          'No. Apple lists the USB-C charge cable as sold separately. The box carries the earbuds, the USB-C MagSafe charging case and five sizes of ear tip.',
      },
      {
        question: 'What sizes of ear tip come in the box?',
        answer: 'Five: XXS, XS, S, M and L. The silicone tips are replaceable, and the seal they make affects both noise cancellation and bass.',
      },
      {
        question: 'Can the AirPods Pro 3 measure heart rate?',
        answer:
          'Yes. Apple lists a built-in heart-rate sensor and says it can track heart rate and calories burned during workouts, with up to 50 workout types in the Fitness app.',
      },
      {
        question: 'Do the AirPods Pro 3 work as hearing aids?',
        answer:
          'They include a Hearing Aid feature alongside a Hearing Test and Hearing Protection. Apple notes that feature availability can vary by region, and says Conversation Boost turns on automatically while the Hearing Aid feature is in use.',
      },
      {
        question: 'What is the difference between the AirPods Pro 3 and AirPods Pro 2?',
        answer:
          "Apple's own comparison is the safe source: it claims up to twice the noise reduction of AirPods Pro 2 on the newer model, and it lists heart-rate sensing and the hearing health tools on the AirPods Pro 3.",
      },
      {
        question: 'Does Live Translation work on every iPhone?',
        answer:
          'No. Apple states that Live Translation requires an Apple Intelligence-enabled iPhone running iOS 26 or later, and that language and region availability apply.',
      },
      {
        question: 'How much does one AirPods Pro 3 earbud weigh?',
        answer:
          'One earbud weighs 5.55 g (0.20 oz), and the charging case weighs 43.99 g (1.55 oz), according to the specifications listed on this sheet.',
      },
    ],
    links: [
      {
        label: 'Audio & wearables',
        href: '/shop/audio-wearables',
        description: 'Every headphone, earbud and wearable the store carries.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'dji-osmo-action-5-pro': {
    productName: 'DJI Osmo Action 5 Pro',
    heading: 'DJI Osmo Action 5 Pro specs, features and buying guide',
    lead: 'The DJI Osmo Action 5 Pro is a small, mount-anywhere action camera with a 1/1.3-inch sensor, 4K recording at up to 120 fps and an OLED touchscreen on each side. It suits riders, divers, hikers and anyone who wants to clamp a camera to something and forget about it, with a 20 m depth rating before the waterproof case goes on.',
    overview: [
      "DJI's own specification table is the source for everything below. The headline hardware is a 1/1.3-inch CMOS sensor, a 155-degree lens with an f/2.8 aperture, 10-bit recording in D-Log M or HLG, and 64 GB of built-in storage of which 47 GB is available to use.",
      "What separates it from a phone camera is not image quality but what it survives and how it mounts: a 146 g body, an IP68 rating for the camera and its case, an operating range from -20 C to 45 C, and DJI's own quick-release clips alongside an adapter mount for third-party accessories.",
      'Two gaps are worth knowing before the feature list. DJI publishes no charging time on its specifications or FAQ pages, so none appears here, and DJI states that electronic stabilisation is not available in Timelapse or Slow Motion modes. Where a number is missing from this page, it is because the manufacturer does not publish it.',
    ],
    priceSection: {
      heading: 'What to check before you buy the DJI Osmo Action 5 Pro',
      paragraphs: [
        'The bundle matters more here than on most cameras, because DJI sells the model as part of combinations that add batteries, mounts and cases. The depth rating is the detail to watch: the camera alone is rated to 20 m, and DJI says the waterproof case takes it to 60 m. If you plan to dive, check which parts a listing includes before ordering.',
        'Storage is the other one. The camera carries 47 GB of usable built-in memory, enough for a morning rather than a holiday, so a microSD card is effectively part of the purchase. DJI lists support up to 1 TB, and cards are not included.',
      ],
    },
    keyFacts: [
      { term: 'Sensor', detail: '1/1.3-inch CMOS' },
      { term: 'Stills', detail: 'Up to 40 MP (7296 x 5472)' },
      { term: 'Video', detail: '4K at up to 120 fps, 1080p at up to 240 fps' },
      { term: 'Stabilisation', detail: 'RockSteady 3.0, RockSteady 3.0+, HorizonBalancing and HorizonSteady' },
      { term: 'Storage', detail: '64 GB built in with 47 GB available, plus microSD to 1 TB' },
      { term: 'Battery', detail: '1950 mAh, up to 240 minutes of recording per DJI' },
      { term: 'Water resistance', detail: 'To 20 m without a case, 60 m with the waterproof case' },
      { term: 'Weight', detail: '146 g' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Two screens, including a front one for framing yourself',
        body: 'DJI fits a 1.46-inch front touchscreen and a 2.5-inch rear one, both rated 800 cd/m2 typical brightness, with the rear panel reaching 1000 cd/m2 peak. For vlogging, or for a helmet or handlebar mount, that means you can check the framing without pulling the camera off its mount.',
      },
      {
        heading: 'Key features explained',
        title: 'Stabilisation modes with published limits',
        body: 'RockSteady 3.0, RockSteady 3.0+, HorizonBalancing and HorizonSteady are the four modes DJI lists. The limits are the useful part: HorizonSteady works at 1080p or 2.7K (16:9) at 60 fps or below, HorizonBalancing adds 4K (16:9) at the same frame rates, and DJI states that electronic stabilisation does not apply in Timelapse or Slow Motion.',
      },
      {
        heading: 'Key features explained',
        title: 'Colour for footage you plan to grade',
        body: 'The camera records 10-bit video in D-Log M or HLG at up to 120 Mbps in MP4 (HEVC). D-Log M is the flat profile, intended to hold highlight and shadow detail for grading later; HLG is the version for HDR playback without a grading step.',
      },
      {
        heading: 'Key features explained',
        title: 'Built-in storage and a battery rated for cold',
        body: 'DJI gives 64 GB of internal memory with 47 GB usable, which means the camera records out of the box, and a 1950 mAh battery it lists at up to 240 minutes recording 1080p/24 at 25 C with the screens and Wi-Fi off. DJI also quotes up to 3.6 hours at -20 C in the same conditions \u2014 both are laboratory figures rather than field results.',
      },
    ],
    deepDive: [
      {
        heading: 'Stabilisation in practice, and by the book',
        paragraphs: [
          "The slow-motion modes are where the limits bite first. DJI lists 4K at 120 fps, 2.7K at 120 fps and 1080p at 120 fps as 4x slow motion, and 1080p at 240 fps as 8x, all recorded natively \u2014 but none of those allow electronic stabilisation. DJI also describes a 1080p/960 \"32x\" super slow motion that is produced by interpolating frames of already-recorded footage, not captured at 960 fps.",
          'Match the mode to the mount and the limits stop mattering. HorizonSteady is the one to pick when the horizon has to stay level, such as a camera on a handlebar or a helmet, but it tops out at 1080p or 2.7K (16:9) at 60 fps. If you want 4K with a locked horizon, HorizonBalancing covers that at 60 fps or below.',
        ],
      },
      {
        heading: 'Using it in and around water',
        paragraphs: [
          'The depth rating is stated in two parts: to 20 m with the camera as it comes, and to 60 m with the waterproof case. DJI recommends the case for long underwater sessions or where water impact is strong, and rates both the camera and the case IP68.',
          'DJI also names what the camera is not built for: hot springs, extreme underwater environments and corrosive or unknown liquids. The published operating range is -20 C to 45 C, and charging should happen between 5 C and 40 C \u2014 worth knowing if you shoot in winter and want to top the battery up outdoors.',
        ],
      },
      {
        heading: 'Storage, audio and power across a shoot day',
        paragraphs: [
          'With 47 GB usable internally and microSD support to 1 TB, the camera can be shot with on day one and given a card later. Audio comes from three built-in microphones recording 48 kHz 16-bit AAC, and DJI documents connecting a third-party microphone over the camera\u2019s USB-C port with a suitable cable.',
          'Charging is the one place DJI is silent on numbers. Its FAQ says the camera supports fast charging with a 30 W USB-C charger, sold separately, and the specifications table lists no charging duration at all. Anyone planning long days should carry spare batteries and plan around that missing figure rather than guess at it.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the DJI Osmo Action 5 Pro, and who should skip it',
      should: [
        'You mount a camera to a helmet, handlebar or chest harness and want something that survives the trip.',
        'You want to frame yourself: the front touchscreen is unusual in a camera this size.',
        'You shoot in cold weather and need a camera rated to -20 C.',
        'You grade your footage and want 10-bit D-Log M rather than a baked-in look.',
      ],
      skip: [
        'You need a published charging time before you buy \u2014 DJI does not publish one.',
        'Your shots are mostly timelapses or slow motion, because DJI states electronic stabilisation is off in both.',
        'You dive past 60 m, which is beyond the camera and case rating DJI gives.',
        'You expect native 4K at 240 fps: DJI lists 1080p as the top slow-motion capture rate.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Osmo Action 5 Pro fits',
        cards: [
          {
            title: 'Riders and drivers',
            body: 'A handlebar or helmet mount, a 146 g body and HorizonSteady at 60 fps or below keep the footage level without a gimbal.',
          },
          {
            title: 'Snorkelling and shallow dives',
            body: 'To 20 m without a housing and 60 m with DJI\u2019s case, with IP68 on both \u2014 and DJI\u2019s own warning against hot springs and corrosive water.',
          },
          {
            title: 'Hiking and travel',
            body: '47 GB built in means the first day is covered before a card is bought, and DJI rates the battery at up to 240 minutes per charge.',
          },
        ],
      },
    ],
    pros: {
      heading: 'DJI Osmo Action 5 Pro pros and cons',
      pros: [
        '1/1.3-inch sensor with stills up to 40 MP',
        '4K at up to 120 fps, and 1080p at up to 240 fps',
        'Four stabilisation modes with the frame-rate limits published',
        '47 GB of usable built-in storage plus microSD support to 1 TB',
        'Two OLED touchscreens, including a front one for framing',
        'Rated to 20 m without a housing and to -20 C operation',
      ],
      cons: [
        'DJI publishes no charging time for the camera',
        'Electronic stabilisation is unavailable in Timelapse and Slow Motion',
        'HorizonSteady and HorizonBalancing stop at 60 fps or below',
        'Runtime and cold-weather figures come from DJI laboratory testing',
      ],
    },
    buyingTips: {
      heading: 'Buying the DJI Osmo Action 5 Pro in the US',
      paragraphs: [
        'Decide the water question first, because it changes what you need in the box. If the camera is for rain, mud and the odd splash, the 20 m rating on its own is more than enough. If it is for diving, you need DJI\u2019s waterproof case to reach the 60 m rating, and that case is not part of every combination DJI ships.',
        'Then match the mode list to what you actually shoot. HorizonSteady stops at 1080p or 2.7K at 60 fps or below, so a 4K slow-motion clip gets no horizon lock at all, and neither mode survives in Timelapse. Finally, budget for a microSD card: the 47 GB inside will get you started, and DJI supports cards up to 1 TB.',
      ],
    },
    faqs: [
      {
        question: 'Is the DJI Osmo Action 5 Pro waterproof?',
        answer:
          'Yes, to 20 m without a housing and to 60 m with DJI\u2019s waterproof case. DJI rates the camera and the case IP68 and warns against hot springs, extreme underwater environments and corrosive liquids.',
      },
      {
        question: 'How long does the Osmo Action 5 Pro battery last?',
        answer:
          'DJI quotes up to 240 minutes recording 1080p/24 at 25 C with RockSteady on and the screens and Wi-Fi off, and up to 3.6 hours at -20 C under the same conditions. Both are laboratory measurements, not field results.',
      },
      {
        question: 'How long does the Osmo Action 5 Pro take to charge?',
        answer:
          'DJI does not publish a charging time on its specifications or FAQ pages. It states that a 30 W USB-C charger is supported and sold separately.',
      },
      {
        question: 'Can the Osmo Action 5 Pro record 4K at 120 fps?',
        answer:
          'Yes, in both 16:9 and 4:3 at 4K, and at 2.7K. The highest native frame rate DJI lists is 1080p at 240 fps for 8x slow motion; the 1080p/960 \u201c32x\u201d mode DJI describes is produced from recorded footage by frame interpolation.',
      },
      {
        question: 'Does the Osmo Action 5 Pro have built-in storage?',
        answer:
          'Yes: 64 GB in total, with 47 GB available to use, plus microSD support for cards up to 1 TB.',
      },
      {
        question: 'Does the Osmo Action 5 Pro have a front screen?',
        answer:
          'Yes. DJI lists a 1.46-inch front OLED touchscreen and a 2.5-inch rear one, with the rear panel rated up to 1000 cd/m2 peak brightness.',
      },
      {
        question: 'Do the stabilisation modes work in every shooting mode?',
        answer:
          'No. DJI states electronic stabilisation is not supported in Timelapse or Slow Motion, and HorizonSteady and HorizonBalancing are limited to 1080p, 2.7K or 4K (16:9) at 60 fps or below.',
      },
    ],
    links: [
      {
        label: 'Cameras',
        href: '/shop/cameras',
        description: 'Cameras and imaging gear the store carries.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'samsung-galaxy-tab-s10-ultra': {
    productName: 'Galaxy Tab S10 Ultra',
    heading: 'Samsung Galaxy Tab S10 Ultra specs, features and buying guide',
    lead: 'The Samsung Galaxy Tab S10 Ultra is a 14.6-inch tablet with a 120 Hz Dynamic AMOLED 2X display, up to 16 GB of memory, an S Pen in the box and IP68 water and dust resistance. It suits people who want one large screen for notes, drawing and split-screen work instead of a laptop plus a tablet.',
    overview: [
      'Samsung sells it as the largest member of the Tab S10 family, and the size is the point: a 14.6-inch 2960 x 1848 panel at up to 120 Hz, with the anti-reflection treatment Samsung lists for the series. The rest of the package is arranged around that screen, from the quad speakers to the S Pen that ships in the box.',
      'Battery and durability are the second half of the story. Samsung rates the battery at 11,200 mAh with up to 16 hours of video playback, supports 45 W Super Fast Charging and rates the tablet IP68 \u2014 with the included S Pen rated IP68 as well.',
      'One thing this sheet deliberately leaves out: Samsung does not publish a processor name on its US pages for this model, so no chip row appears here. Where a figure is missing from this page, the manufacturer does not state it.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Galaxy Tab S10 Ultra',
      paragraphs: [
        'Two accessories decide how you will actually use it. The S Pen is included, so writing and sketching work out of the box; the 45 W charger is not, and Samsung lists it separately, so a first-time buyer should plan for that.',
        'Memory is the other fork. Samsung lists the Ultra with up to 16 GB of RAM and storage of 256 GB, 512 GB or 1 TB, and the US pages do not spell out which RAM and storage combinations are sold there. If a specific pairing matters \u2014 16 GB with 1 TB, say \u2014 check what a given listing actually is rather than assuming.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '14.6-inch Dynamic AMOLED 2X, 2960 x 1848' },
      { term: 'Refresh rate', detail: 'Up to 120 Hz' },
      { term: 'Memory', detail: 'Up to 16 GB of RAM' },
      { term: 'Storage', detail: '256 GB, 512 GB or 1 TB, plus microSD to 1.5 TB' },
      { term: 'Battery', detail: '11,200 mAh, up to 16 hours of video playback per Samsung' },
      { term: 'Charging', detail: '45 W Super Fast Charging support, charger sold separately' },
      { term: 'S Pen', detail: 'Included in the box' },
      { term: 'Weight', detail: '718 g for the Wi-Fi model' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 14.6-inch panel that keeps up with a stylus',
        body: 'The screen is a Dynamic AMOLED 2X panel at 2960 x 1848 with a refresh rate up to 120 Hz; Samsung measures it as 14.6 inches across the full rectangle and 14.5 inches once the rounded corners are accounted for. The anti-reflection treatment Samsung lists for the series matters more on a screen this size, because there is simply more glass to catch a window.',
      },
      {
        heading: 'Key features explained',
        title: 'The S Pen is in the box, and it is IP68 rated',
        body: 'Samsung includes the S Pen with the Ultra and rates it IP68 alongside the tablet. Because it needs no charging and no pairing, it is the accessory most likely to be used every day \u2014 notes, annotations and sketches without reaching for a bag.',
      },
      {
        heading: 'Key features explained',
        title: 'Battery sized for a large screen',
        body: 'An 11,200 mAh cell is what a 14.6-inch display needs, and Samsung quotes up to 16 hours of video playback from it. Charging is supported at 45 W Super Fast Charging, with the charger sold separately \u2014 worth knowing before the tablet arrives.',
      },
      {
        heading: 'Key features explained',
        title: 'Galaxy AI features aimed at notes and screenshots',
        body: 'Samsung lists Circle to Search, Note Assist \u2014 transcription, organising and summarising notes \u2014 Sketch to Image and Transcript assist, plus Gallery tools including Portrait Studio, Live Effects and Instant Slow-mo, and translation of website and PDF text.',
      },
    ],
    deepDive: [
      {
        heading: 'A large screen for notes, drawing and split-screen work',
        paragraphs: [
          'The case for a tablet this size is not portability, it is canvas. At 2960 x 1848 with a refresh rate up to 120 Hz, two documents side by side stay readable, and the S Pen makes annotation as direct as it is on paper \u2014 which is why Samsung pairs the pen with the transcription and summarising tools in Note Assist.',
          'The trade is weight and bulk: Samsung lists 718 g for the Wi-Fi model and a thickness of 5.4 mm. That is light for the screen area and heavy for one hand, so it is a device that lives on a desk or in a bag rather than in a pocket.',
        ],
      },
      {
        heading: 'Battery, charging and how Samsung measures its numbers',
        paragraphs: [
          'Samsung\u2019s 16-hour video figure is not a mixed-use number: it describes local 720p video played full screen with Wi-Fi and mobile data off and set brightness and volume. Real use \u2014 streaming, split-screen work and a bright screen outdoors \u2014 will draw more, which is why the 11,200 mAh capacity is the more useful fact to carry in your head.',
          'Charging support tops out at 45 W Super Fast Charging, and the charger is a separate purchase. Nothing in Samsung\u2019s published pages suggests the tablet charges faster with a different accessory, so the practical advice is simply to allow for the charger in the budget.',
        ],
      },
      {
        heading: 'Durability: what IP68 covers and what it does not',
        paragraphs: [
          'Samsung rates the tablet IP68 and describes water resistance in up to 5 feet of water for up to 30 minutes, with the device rinsed of residue and dried afterwards. The S Pen carries the same IP68 rating, which is unusual for a stylus and useful in a kitchen or on a wet campsite table.',
          'Samsung also states plainly that water and dust resistance is not permanent and can be reduced by physical damage or wear. That is the sentence to remember: the rating covers an accident, not a habit, and it is not a licence to use the tablet as a poolside device.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Galaxy Tab S10 Ultra, and who should skip it',
      should: [
        'You want a large canvas for handwritten notes, sketches and annotation, with the S Pen included.',
        'You want one screen for streaming, browsing and light split-screen work rather than two devices.',
        'You keep a tablet in places where a splash is possible: IP68 covers the tablet and the S Pen.',
        'You need expandable storage \u2014 microSD support is listed up to 1.5 TB.',
      ],
      skip: [
        'You need the processor published before you buy: Samsung\u2019s US pages for this model do not name it.',
        'You expect a charger in the box \u2014 the 45 W Super Fast Charger is sold separately.',
        'You want to one-hand the tablet: Samsung lists 718 g for the Wi-Fi model.',
        'You need a keyboard included; Samsung lists keyboard accessories separately.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Tab S10 Ultra fits',
        cards: [
          {
            title: 'Note-taking and study',
            body: 'A 14.6-inch canvas with the S Pen included, plus Note Assist for transcription and automatic formatting of what you wrote.',
          },
          {
            title: 'Drawings, sketches and annotated documents',
            body: 'Sketch to Image and the S Pen sit alongside a 120 Hz panel, so strokes land where you put them rather than a frame later.',
          },
          {
            title: 'Streaming and shared screens',
            body: 'Quad speakers with Dolby Atmos and an 11,200 mAh battery rated at up to 16 hours of video playback on Samsung\u2019s own measurement.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Samsung Galaxy Tab S10 Ultra pros and cons',
      pros: [
        '14.6-inch Dynamic AMOLED 2X display at up to 120 Hz',
        'Up to 16 GB of memory and storage up to 1 TB',
        'microSD support up to 1.5 TB',
        '11,200 mAh battery with 45 W Super Fast Charging support',
        'S Pen included, and IP68 rated like the tablet',
        'Quad speakers with Dolby Atmos',
      ],
      cons: [
        'Samsung does not name the processor on its US pages for this model',
        'The 45 W charger is sold separately',
        'US RAM and storage pairings are not published by Samsung',
        'No operating-system version or upgrade promise is stated on the US pages reviewed',
        '718 g is a two-handed device in practice',
      ],
    },
    buyingTips: {
      heading: 'Buying the Galaxy Tab S10 Ultra in the US',
      paragraphs: [
        'Start with the two things that ship differently: the S Pen is included and the 45 W charger is not, so a first purchase really is the tablet plus a charger. If you already own a Samsung fast charger of that rating, this is the one place where the price you see is not the whole cost of getting started.',
        'Then settle memory and storage. Samsung sells the Ultra with up to 16 GB of RAM and 256 GB, 512 GB or 1 TB of storage but does not publish which pairings reach the US, so read the listing for the combination you want rather than assuming the line-up mirrors another region. A microSD card up to 1.5 TB is the inexpensive way to add room for video, and it is sold separately.',
      ],
    },
    faqs: [
      {
        question: 'Does the Galaxy Tab S10 Ultra come with an S Pen?',
        answer:
          'Yes. Samsung includes the S Pen with the Ultra, and rates it IP68 alongside the tablet, so it works the same way after a splash.',
      },
      {
        question: 'Is the Galaxy Tab S10 Ultra waterproof?',
        answer:
          'Samsung rates it IP68 and describes water resistance in up to 5 feet of water for up to 30 minutes, advising that the device is rinsed of residue and dried afterwards. Samsung also states that resistance is not permanent and can be reduced by damage or wear.',
      },
      {
        question: 'What processor does the Galaxy Tab S10 Ultra use?',
        answer:
          'Samsung\u2019s US pages for this model do not name the processor, so this sheet does not publish one. Check the listing you are buying from for the chip it states.',
      },
      {
        question: 'How big is the Galaxy Tab S10 Ultra battery, and how long does it last?',
        answer:
          'Samsung lists an 11,200 mAh typical capacity and up to 16 hours of video playback. That figure is Samsung\u2019s own measurement of local 720p playback with Wi-Fi and mobile data off at set brightness and volume, not a mixed-use estimate.',
      },
      {
        question: 'Does the Galaxy Tab S10 Ultra support a microSD card?',
        answer:
          'Yes, cards up to 1.5 TB, sold separately. The tablet itself comes with 256 GB, 512 GB or 1 TB of built-in storage depending on the model.',
      },
      {
        question: 'How much RAM does the Galaxy Tab S10 Ultra have?',
        answer:
          'Samsung lists up to 16 GB of RAM for the Ultra. It does not publish which RAM and storage combinations are sold in the US, so check the configuration on the listing itself.',
      },
      {
        question: 'Is a charger included with the Galaxy Tab S10 Ultra?',
        answer:
          'No. Samsung lists the 45 W Super Fast Charger as sold separately, while charging itself is supported at 45 W.',
      },
      {
        question: 'What Galaxy AI features does the Tab S10 Ultra have?',
        answer:
          'Samsung lists Circle to Search, Note Assist, Sketch to Image and Transcript assist, along with Gallery tools including Portrait Studio, Live Effects and Instant Slow-mo, and translation of website and PDF text.',
      },
    ],
    links: [
      {
        label: 'Laptops & PCs',
        href: '/shop/laptops',
        description: 'Tablets, laptops and desktop PCs the store carries.',
      },
      {
        label: 'Galaxy S26 Ultra spec sheet',
        href: '/quick-look/samsung-galaxy-s26-ultra',
        description: 'Another Samsung spec sheet \u2014 the flagship phone this tablet pairs with.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'samsung-galaxy-s26-ultra': {
    productName: 'Galaxy S26 Ultra',
    heading: 'Samsung Galaxy S26 Ultra specs, features and buying guide',
    lead: "The Samsung Galaxy S26 Ultra is Samsung's flagship phone for 2026: a 6.9-inch QHD+ display with a built-in Privacy Display, a 200 MP main camera and the Snapdragon 8 Elite Gen 5 for Galaxy. It suits anyone who wants the largest Samsung screen, the S Pen that comes with it, and does not mind a big phone.",
    overview: [
      'Samsung sells the model in three US configurations: 12 GB of memory with 256 GB or 512 GB of storage, and 16 GB with 1 TB. The display is a 6.9-inch Dynamic AMOLED 2X panel at QHD+ with an adaptive refresh rate up to 120 Hz, which Samsung measures as 6.7 inches once the rounded corners are taken into account.',
      'The feature Samsung leads with is the Privacy Display, which Samsung says makes the screen appear dark when it is viewed from an angle \u2014 a hardware answer to reading a message on a train. Around it sit four rear cameras led by a 200 MP sensor, a 5,000 mAh battery supporting up to 60 W wired charging, IP68 protection and the S Pen the Ultra line is known for.',
      'Two things this sheet does not carry, because Samsung does not publish them on its US pages: the phone weight, and the exact pixel resolution behind the \u201cQHD+\u201d label. Where a figure is missing on this page, the manufacturer does not state it.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Galaxy S26 Ultra',
      paragraphs: [
        'Storage and memory arrive as one choice rather than two: 12 GB of RAM comes with 256 GB or 512 GB, and 16 GB comes with 1 TB. If the extra memory is what you want, the 1 TB model is the only route to it in Samsung\u2019s US line-up.',
        'Then the S Pen, which Samsung states does not support Bluetooth or Air Actions on this model. That rules it out as a remote shutter or a gesture controller; it remains a writing and drawing tool. Charging is the last number to plan around: the phone supports Super Fast Charging 3.0 up to 60 W over a cable and up to 25 W wirelessly.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '6.9-inch Dynamic AMOLED 2X at QHD+' },
      { term: 'Refresh rate', detail: 'Up to 120 Hz, adaptive' },
      { term: 'Processor', detail: 'Snapdragon 8 Elite Gen 5 for Galaxy' },
      { term: 'Main camera', detail: '200 MP wide at f/1.4' },
      { term: 'Battery', detail: '5,000 mAh' },
      { term: 'Wired charging', detail: 'Super Fast Charging 3.0 up to 60 W' },
      { term: 'Wireless charging', detail: 'Up to 25 W, plus Wireless PowerShare' },
      { term: 'Durability', detail: 'IP68 with an Armor Aluminum frame and Gorilla Armor 2' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A Privacy Display built into the panel',
        body: 'Samsung\u2019s headline addition for this generation is a display feature rather than a software toggle: the Privacy Display makes the screen appear dark when viewed from an angle, which is the situation a phone faces on a plane or a crowded train. Samsung lists it alongside the usual QHD+ resolution and 120 Hz adaptive refresh.',
      },
      {
        heading: 'Key features explained',
        title: 'Four cameras led by a 200 MP sensor',
        body: 'The main camera is a 200 MP wide sensor at f/1.4, next to a 50 MP ultra wide at f/1.9 and a quad telephoto system built from 50 MP at f/2.9 and a 10 MP sensor. The front camera is 12 MP. Those are Samsung\u2019s published figures; the optical zoom factors Samsung prints may vary by model and region, so check the listing if zoom length matters to you.',
      },
      {
        heading: 'Key features explained',
        title: 'Snapdragon 8 Elite Gen 5 for Galaxy',
        body: 'Samsung names the Snapdragon 8 Elite Gen 5 for Galaxy as the chip in the S26 Ultra, which is the version customised for Galaxy devices. Memory and storage are paired: 12 GB with 256 GB or 512 GB, and 16 GB with 1 TB in the US line-up.',
      },
      {
        heading: 'Key features explained',
        title: 'Charging that splits into three numbers',
        body: 'A 5,000 mAh battery carries Super Fast Charging 3.0 up to 60 W over a cable, Super Fast Wireless Charging up to 25 W on a pad, and Wireless PowerShare for topping up another device on the back of the phone.',
      },
    ],
    deepDive: [
      {
        heading: 'What the Privacy Display does, in Samsung\u2019s own words',
        paragraphs: [
          'Samsung describes the feature simply: the display appears dark when the phone is viewed from an angle, so a passer-by at your side gets less of the screen than you do. That is a panel-level change rather than an app or a filter, which is why Samsung lists it with the display specifications rather than with the software features.',
          'The practical benefit is narrow and real: it is for reading something private next to strangers. It is not a substitute for a screen lock, and Samsung does not present it as one.',
        ],
      },
      {
        heading: 'The camera system, by the numbers',
        paragraphs: [
          'Samsung\u2019s US material lists a 200 MP wide camera at f/1.4 \u2014 a wider aperture than the ultra wide and telephoto lenses beside it, which is what makes the main sensor the one to reach for indoors. The ultra wide is 50 MP at f/1.9, and the quad telephoto system pairs a 50 MP f/2.9 lens with a 10 MP sensor.',
          'The front camera is 12 MP. Samsung does not publish an aperture for the 10 MP telephoto or the front camera in the US material reviewed for this sheet, so those two numbers stay out rather than being filled in from elsewhere.',
        ],
      },
      {
        heading: 'Battery, charging and durability',
        paragraphs: [
          'The capacity is 5,000 mAh, with up to 60 W over a cable and up to 25 W on a wireless pad; Wireless PowerShare lets the phone charge another device on its back. As always, those are Samsung\u2019s own ratings rather than independently measured results, and real charging speeds depend on the charger and cable used.',
          'For durability Samsung lists IP68 water and dust resistance, an Armor Aluminum frame and Corning Gorilla Armor 2 on the front and back. Samsung does not describe the S26 Ultra frame as titanium, so this sheet does not either, and Samsung adds the usual caution that water resistance can be reduced by physical damage.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Galaxy S26 Ultra, and who should skip it',
      should: [
        'You want the largest Samsung screen with the S Pen included rather than sold separately.',
        'You want the 16 GB / 1 TB configuration that exists only on the top model of this line.',
        'Reading something private in a crowd is a real concern and the Privacy Display appeals to you.',
        'You want 200 MP stills, IP68 protection and Gorilla Armor 2 in one device.',
      ],
      skip: [
        'You need the phone weight before buying: Samsung does not publish it on its US pages for this model.',
        'You want S Pen remote shutter or gesture control, since Samsung states the S Pen does not support Bluetooth or Air Actions.',
        'You want a compact phone \u2014 the display measures 6.9 inches across the full rectangle.',
        'You need the exact pixel resolution rather than the QHD+ label Samsung publishes.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Galaxy S26 Ultra fits',
        cards: [
          {
            title: 'Notes, markup and sketches',
            body: 'The S Pen ships with the phone and stores inside it, so an idea can be written down without unlocking anything else.',
          },
          {
            title: 'Photography on the move',
            body: 'A 200 MP f/1.4 main camera with a 50 MP ultra wide and a quad telephoto system, backed by 5,000 mAh and 60 W charging.',
          },
          {
            title: 'Privacy in public',
            body: 'Samsung\u2019s Privacy Display darkens the screen to anyone reading it from the side \u2014 the most specific new feature on this model.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Samsung Galaxy S26 Ultra pros and cons',
      pros: [
        '6.9-inch QHD+ Dynamic AMOLED 2X display with a built-in Privacy Display',
        '200 MP f/1.4 main camera plus a 50 MP ultra wide and a quad telephoto system',
        'Snapdragon 8 Elite Gen 5 for Galaxy, with up to 16 GB of RAM and 1 TB of storage',
        '5,000 mAh with up to 60 W wired, 25 W wireless and Wireless PowerShare',
        'IP68, Armor Aluminum frame and Corning Gorilla Armor 2',
        'S Pen included with the phone',
      ],
      cons: [
        'Samsung does not publish the phone weight or full dimensions on its US pages',
        'The S Pen does not support Bluetooth or Air Actions on this model',
        'The exact pixel resolution is not published, so the sheet uses QHD+ as Samsung does',
        'Battery and charging numbers are Samsung ratings rather than independent measurements',
      ],
    },
    buyingTips: {
      heading: 'Buying the Galaxy S26 Ultra in the US',
      paragraphs: [
        'Decide memory first, because it cannot be added later: 16 GB of RAM comes only with the 1 TB model in Samsung\u2019s US line-up, and the other two configurations carry 12 GB. If you keep a phone for several years, that is the fork worth paying attention to.',
        'After that, treat the S Pen as a writing tool rather than a remote. Samsung states clearly that the S Pen for this model does not support Bluetooth or Air Actions, so anything you were planning to control from across the room is out \u2014 and if that matters, it is better to know before ordering than after.',
      ],
    },
    faqs: [
      {
        question: 'What processor does the Galaxy S26 Ultra use?',
        answer:
          'The Snapdragon 8 Elite Gen 5 for Galaxy, the version Samsung says is customised for Galaxy devices, according to its US comparison material for this model.',
      },
      {
        question: 'How much RAM and storage does the Galaxy S26 Ultra have?',
        answer:
          'Samsung\u2019s US configurations are 12 GB of RAM with 256 GB or 512 GB of storage, and 16 GB of RAM with 1 TB.',
      },
      {
        question: 'Does the Galaxy S26 Ultra come with an S Pen?',
        answer:
          'Yes, the phone includes an S Pen. Samsung states that the S Pen for this model does not support Bluetooth or Air Actions, so remote shutter and gesture controls are not available.',
      },
      {
        question: 'What is the Privacy Display on the Galaxy S26 Ultra?',
        answer:
          'A display feature Samsung says makes the screen appear dark when it is viewed from an angle, so people beside you see less of what is on screen.',
      },
      {
        question: 'How fast does the Galaxy S26 Ultra charge?',
        answer:
          'Samsung lists Super Fast Charging 3.0 up to 60 W over a cable, Super Fast Wireless Charging up to 25 W, and Wireless PowerShare for charging another device.',
      },
      {
        question: 'Is the Galaxy S26 Ultra waterproof?',
        answer:
          'It carries an IP68 water and dust resistance rating, alongside an Armor Aluminum frame and Corning Gorilla Armor 2. Samsung cautions that water resistance can be reduced by physical damage.',
      },
      {
        question: 'What cameras does the Galaxy S26 Ultra have?',
        answer:
          'A 200 MP wide camera at f/1.4, a 50 MP ultra wide at f/1.9 and a quad telephoto system pairing a 50 MP f/2.9 lens with a 10 MP sensor, plus a 12 MP front camera.',
      },
      {
        question: 'Does the Galaxy S26 Ultra have a titanium frame?',
        answer:
          'Samsung\u2019s US material for this model describes an Armor Aluminum frame with Corning Gorilla Armor 2, and does not identify the frame as titanium.',
      },
    ],
    links: [
      {
        label: 'Smartphones',
        href: '/shop/smartphones',
        description: 'Every phone the store carries.',
      },
      {
        label: 'Galaxy Tab S10 Ultra spec sheet',
        href: '/quick-look/samsung-galaxy-tab-s10-ultra',
        description: 'The other Samsung spec sheet \u2014 the tablet that shares the S Pen.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'honor-robot-phone': {
    productName: 'HONOR Robot Phone',
    heading: 'HONOR Robot Phone specs, features and buying guide',
    lead: 'The HONOR Robot Phone is a 6.31-inch handset whose rear camera sits on a motorised gimbal arm that lifts out of the body, so the camera can turn and track without you moving the phone. It is aimed at people who shoot video and take photos on a phone and want the framing to behave like a small gimbal rather than a fixed lens.',
    overview: [
      'The moving camera is the whole idea. HONOR describes a 4-DoF motorised system with a 3-axis mechanical gimbal stabilisation system it calls the Titanium Agile Gimbal, carrying a 200 MP main sensor. The same phone also carries a 200 MP periscope telephoto and a 50 MP ultra wide, so the gimbal arm is an addition to a full camera set rather than a replacement for one.',
      'Around that, HONOR lists specifications that read like a current flagship: a 6.31-inch LTPO OLED panel with an adaptive 1-120 Hz refresh rate and a 6,800-nit peak brightness, the Snapdragon 8 Elite Gen 5, up to 16 GB of memory with 1 TB of storage, and a 7,060 mAh battery with 120 W wired and 50 W wireless HONOR SuperCharge.',
      'Two facts matter before the feature list. The first is where it is sold: HONOR\u2019s own pages and launch announcement point to China, with pre-orders from 12 August 2026 and sales from 18 August, and no HONOR US sales page for the model was found. The second is durability: HONOR lists IP54, which covers splashes rather than immersion. Everything below is HONOR\u2019s own published data, named in the sources note on this page.',
    ],
    priceSection: {
      heading: 'What to check before you buy the HONOR Robot Phone',
      paragraphs: [
        'The market question comes first, and HONOR\u2019s own pages answer it: the model is listed for sale in China, and HONOR\u2019s launch announcement describes Chinese pre-orders and a Chinese on-sale date. No HONOR US sales page for the Robot Phone was found, and the US address on HONOR\u2019s site redirects to its global site. If you are buying from outside HONOR\u2019s listed market, you are buying an imported device, and the software experience, the app ecosystem and the update schedule are the things to think through before ordering.',
        'The second thing to settle is the gimbal itself. A motorised camera arm is a moving part, and HONOR publishes no service-life figure or drop rating for it. It is also the reason the phone is 9.59 mm thick and around 248 g, so it changes how the device feels in a pocket long before it changes how a photo looks.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '6.31-inch LTPO OLED, 1216 x 2640, 1-120 Hz' },
      { term: 'Processor', detail: 'Snapdragon 8 Elite Gen 5' },
      { term: 'Memory and storage', detail: '12 GB + 512 GB, or 16 GB + 1 TB' },
      { term: 'Rear cameras', detail: '200 MP gimbal main, 50 MP ultra wide, 200 MP periscope telephoto' },
      { term: 'Gimbal', detail: '4-DoF motorised arm with 3-axis mechanical stabilisation' },
      { term: 'Battery', detail: '7,060 mAh' },
      { term: 'Charging', detail: '120 W wired, 50 W wireless' },
      { term: 'Water and dust', detail: 'IP54' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A camera on a motorised arm',
        body: 'HONOR describes four degrees of freedom on the rear camera module and a 3-axis mechanical gimbal, which is a different approach to stabilisation from the sensor-shift systems most phones use: the hardware moves the whole camera rather than the sensor inside it. HONOR says the arm can track subjects and locate a voice source, and it publishes hands-free gesture controls as part of the same idea \u2014 the camera turns to follow rather than you turning the phone.',
      },
      {
        heading: 'Key features explained',
        title: 'Three high-resolution rear cameras',
        body: 'The gimbal carries a 200 MP sensor with a 1/1.28-inch size, an f/1.6 aperture and optical image stabilisation. Beside it sit a 50 MP ultra wide at f/2.0 with a 122-degree field of view, and a 200 MP periscope telephoto on a 1/1.4-inch sensor at f/2.6 with 2.7x optical zoom and optical stabilisation of its own. HONOR lists digital zoom to 200x, which is an interpolated figure rather than an optical one.',
      },
      {
        heading: 'Key features explained',
        title: 'A 7,060 mAh battery with 120 W charging',
        body: 'The capacity is large for a phone this size, and HONOR pairs it with 120 W wired and 50 W wireless HONOR SuperCharge. Those are HONOR\u2019s ratings rather than measured results, and HONOR does not publish a charging-time figure on the specification pages reviewed, so the wattage tells you the class of charging rather than how long a fill takes.',
      },
      {
        heading: 'Key features explained',
        title: 'MagicOS 10 with YOYO Robot Mode',
        body: 'The software is MagicOS 10 on Android 16, and HONOR groups the robot-camera behaviours under YOYO Robot Mode: multimodal perception, gesture recognition, AI subject tracking, voice-source localisation, auto execution and live-stream or video-call tracking. HONOR also lists Camera Agent, Magic Pose and AI-assisted composition among the shooting features.',
      },
    ],
    deepDive: [
      {
        heading: 'What the robotic camera changes about shooting',
        paragraphs: [
          'A phone camera normally moves when you move. HONOR\u2019s design separates those two things: the arm can change the camera\u2019s angle while the handset stays where it is, which is why subject tracking and gesture control matter more here than they would on a fixed module. For filming yourself, or for leaving the phone on a table while you move around, that is the difference between holding a conversation with a subject and pointing a lens at one.',
          'The trade-offs are physical. Every moving part is a part that can wear, and HONOR publishes no durability figure for the mechanism. The module also makes the phone thicker than a conventional handset at 9.59 mm and heavier at about 248 g. If most of your photography is quick snapshots, the mechanism is doing expensive work you may never ask it to do.',
        ],
      },
      {
        heading: 'The three rear cameras, side by side',
        paragraphs: [
          'HONOR\u2019s specification page gives enough detail to compare the rear cameras directly, which is worth doing because the three lenses are built for different jobs rather than being the same sensor at three lengths.',
        ],
        table: {
          head: ['Rear camera, per HONOR', 'Sensor', 'Aperture', 'Stabilisation'],
          rows: [
            ['Gimbal main, 200 MP', '1/1.28-inch', 'f/1.6', 'Optical, on the motorised arm'],
            ['Ultra wide, 50 MP', 'Not stated by HONOR', 'f/2.0', 'Not stated by HONOR'],
            ['Periscope telephoto, 200 MP', '1/1.4-inch', 'f/2.6', 'Optical'],
          ],
        },
      },
      {
        heading: 'Display, size and what the numbers mean in the hand',
        paragraphs: [
          'The panel is a 6.31-inch LTPO OLED at 1216 x 2640 with an adaptive refresh rate between 1 and 120 Hz, and HONOR quotes a 6,800-nit peak brightness. Peak brightness figures describe small highlights rather than a full white screen, so treat it as a measure of outdoor legibility rather than of how bright the whole display gets.',
          'The frame measures 151.43 by 72.86 by 9.59 mm at about 248 g. A 6.31-inch screen is compact by current flagship standards, which makes the phone easier to hold with one hand than its weight suggests \u2014 but the depth and the weight both come from the camera system, so the Robot Phone is a device you choose for what the arm does.',
        ],
      },
      {
        heading: 'Software support, and the one number HONOR does not give',
        paragraphs: [
          'The operating system is MagicOS 10 based on Android 16. HONOR publishes a seven-year Android and security-update commitment for its Magic series, but that announcement is about the Magic series and does not establish a Robot Phone schedule; HONOR\u2019s current security-update bulletin page does not list the Robot Phone either. If you keep phones for five years, that gap is worth weighing before you buy a first-generation moving camera.',
          'What HONOR does publish is the feature list: YOYO Robot Mode, gesture controls, AI subject tracking, voice-source localisation, auto execution, and camera-side tools including Magic Pose and AI-assisted composition. Those are the parts of the software that depend on the hardware, which is why they are the parts least likely to appear on another phone.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the HONOR Robot Phone, and who should skip it',
      should: [
        'You film yourself or track moving subjects and want the camera to do the turning.',
        'You want a compact 6.31-inch flagship with a genuinely different camera system.',
        'You are comfortable buying a device whose listed market is China, and understand what that means for apps and software.',
        'You want a large battery in a small body: 7,060 mAh with 120 W wired charging.',
      ],
      skip: [
        'You need a phone sold and supported in your own market by HONOR \u2014 HONOR lists China for this model.',
        'You want water protection beyond splashes: HONOR lists IP54.',
        'You need a published operating-system update commitment, which HONOR does not state for this model.',
        'You dislike moving parts in a device you will keep for years; HONOR publishes no durability rating for the gimbal.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Robot Phone fits',
        cards: [
          {
            title: 'Filming yourself',
            body: 'The arm turns the camera to the subject, so a phone propped on a desk can follow you instead of you re-framing it every few seconds.',
          },
          {
            title: 'Live streaming and video calls',
            body: 'HONOR lists live-stream and video-call tracking alongside voice-source localisation, which is the pair of features that makes the gimbal useful after the novelty wears off.',
          },
          {
            title: 'Photographers who want reach',
            body: 'A 200 MP periscope telephoto with 2.7x optical zoom sits next to the 200 MP main camera, so the long lens is a real sensor rather than a crop.',
          },
        ],
      },
    ],
    pros: {
      heading: 'HONOR Robot Phone pros and cons',
      pros: [
        'A 4-DoF motorised gimbal camera with 3-axis mechanical stabilisation',
        '200 MP gimbal main camera and a 200 MP periscope telephoto',
        '6.31-inch LTPO OLED at 1-120 Hz with 6,800-nit peak brightness',
        'Snapdragon 8 Elite Gen 5 with up to 16 GB of memory and 1 TB of storage',
        '7,060 mAh battery with 120 W wired and 50 W wireless charging',
        'Hands-free gesture controls and subject tracking',
      ],
      cons: [
        'HONOR lists China as the sales market, and no US sales page for the model was found',
        'IP54 only, which covers splashes rather than immersion',
        'No Robot Phone-specific operating-system update commitment is published',
        'No durability or service-life figure is published for the moving camera arm',
        'Battery and charging figures are HONOR ratings rather than independent measurements',
      ],
    },
    buyingTips: {
      heading: 'Buying the HONOR Robot Phone',
      paragraphs: [
        'Start with the market, because everything else depends on it. HONOR\u2019s own pages list the Robot Phone in China, and the launch announcement describes Chinese pre-orders from 12 August 2026 and sales from 18 August. If you are buying outside that market, work out the software and support position first, and check what radio bands the version you are buying covers against your own carrier \u2014 HONOR does not publish a US-market variant of this model.',
        'Then decide whether you want the moving camera at all. It is the reason the phone is thicker and heavier than its screen size suggests, and it is the feature that has no published durability rating. If the answer is yes, the rest of the specification \u2014 Snapdragon 8 Elite Gen 5, up to 16 GB and 1 TB, a 6.31-inch 120 Hz panel and a 7,060 mAh battery \u2014 is a current flagship specification, so you are buying the mechanism rather than settling for the hardware around it.',
      ],
    },
    faqs: [
      {
        question: 'What is the HONOR Robot Phone?',
        answer:
          'A 6.31-inch Android phone whose rear camera sits on a motorised 4-DoF gimbal arm with 3-axis mechanical stabilisation, carrying a 200 MP main sensor. HONOR announced it on 12 August 2026.',
      },
      {
        question: 'Is the HONOR Robot Phone sold in the US?',
        answer:
          'No HONOR US sales page for the model was found, and the US address on HONOR\u2019s site redirects to its global site. HONOR\u2019s own pages and launch announcement point to China, with sales starting 18 August 2026.',
      },
      {
        question: 'How many cameras does the Robot Phone have?',
        answer:
          'Three on the back: a 200 MP gimbal main camera on a 1/1.28-inch sensor at f/1.6, a 50 MP ultra wide at f/2.0 with a 122-degree field of view, and a 200 MP periscope telephoto on a 1/1.4-inch sensor at f/2.6 with 2.7x optical zoom. The front camera is 50 MP.',
      },
      {
        question: 'What is 4-DoF on the Robot Phone camera?',
        answer:
          'It describes four degrees of freedom of movement in HONOR\u2019s motorised camera arm, which HONOR pairs with a 3-axis mechanical gimbal stabilisation system it calls the Titanium Agile Gimbal.',
      },
      {
        question: 'Is the HONOR Robot Phone waterproof?',
        answer:
          'HONOR lists IP54 for this model, which protects against dust and splashes rather than immersion. It is not a phone to take swimming.',
      },
      {
        question: 'How long does the Robot Phone battery last?',
        answer:
          'HONOR lists a 7,060 mAh capacity with 120 W wired and 50 W wireless HONOR SuperCharge. HONOR does not publish a battery-life or charging-time figure on the pages reviewed for this sheet.',
      },
      {
        question: 'What software does the HONOR Robot Phone run?',
        answer:
          'MagicOS 10 based on Android 16, with YOYO Robot Mode, gesture recognition, AI subject tracking, voice-source localisation and hands-free gesture controls.',
      },
      {
        question: 'How long will the Robot Phone get software updates?',
        answer:
          'HONOR does not state a Robot Phone-specific operating-system or security-update commitment. Its published seven-year commitment covers the Magic series, and HONOR\u2019s current security-update bulletin does not list the Robot Phone.',
      },
    ],
    links: [
      {
        label: 'Smartphones',
        href: '/shop/smartphones',
        description: 'Every phone the store carries.',
      },
      {
        label: 'Galaxy S26 Ultra spec sheet',
        href: '/quick-look/samsung-galaxy-s26-ultra',
        description: 'Another flagship spec sheet, for comparison.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'apple-iphone-17-pro-max': {
    productName: 'iPhone 17 Pro Max',
    heading: 'Apple iPhone 17 Pro Max specs, features and buying guide',
    lead: 'The iPhone 17 Pro Max is Apple\u2019s 6.9-inch flagship from 2025, built around the A19 Pro chip and a 48 MP Pro Fusion camera system that reaches 8x optical-quality zoom. It suits anyone who wants the largest iPhone display, the longest battery Apple rates in this generation, and a camera system that covers everything from wide to long without switching phones.',
    overview: [
      'The display is a 6.9-inch OLED Super Retina XDR panel at 2868 x 1320, with ProMotion running adaptively up to 120 Hz and an Always-On display. The chip is the A19 Pro, which Apple lists as a 6-core CPU with two performance and four efficiency cores, a 6-core GPU with Neural Accelerators and a 16-core Neural Engine.',
      'The camera system is where the model distinguishes itself: three 48 MP sensors \u2014 a Fusion Main at f/1.78, a Fusion Ultra Wide at f/2.2 and a Fusion Telephoto at f/2.8 on a tetraprism design \u2014 covering an 8x optical-quality zoom in, a 16x range and up to 40x digital. Storage runs from 256 GB to 2 TB.',
      'One availability fact belongs up front. Apple\u2019s current iPhone line-up page lists iPhone 18 Pro, iPhone Air, iPhone 17 and iPhone 17e, and does not include the iPhone 17 Pro Max, so Apple no longer presents this model as current, even though its technical specifications page for it remains live. Everything below comes from Apple\u2019s own pages, named in the sources note on this page.',
    ],
    priceSection: {
      heading: 'What to check before you buy the iPhone 17 Pro Max',
      paragraphs: [
        'The first thing to settle is which generation you are buying. Apple\u2019s current line-up page promotes the iPhone 18 Pro and does not list the 17 Pro Max, so a listing for this model is selling a previous-generation phone. That does not make it a bad buy \u2014 the specification is unchanged and Apple\u2019s support page for it is live \u2014 but it does mean comparing it with what replaced it before deciding.',
        'Then check the details that vary by model rather than by listing. Storage runs from 256 GB to 2 TB, and the battery and camera figures Apple publishes are identical across the Pro Max line-up, so capacity is the main thing a listing will change. US models use dual eSIM and, per Apple, are not compatible with physical SIM cards at all.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '6.9-inch OLED Super Retina XDR, 2868 x 1320 at 460 ppi' },
      { term: 'Refresh rate', detail: 'ProMotion, adaptive up to 120 Hz, Always-On' },
      { term: 'Chip', detail: 'A19 Pro: 6-core CPU, 6-core GPU, 16-core Neural Engine' },
      { term: 'Storage', detail: '256 GB, 512 GB, 1 TB or 2 TB' },
      { term: 'Rear cameras', detail: 'Three 48 MP sensors: Fusion Main, Ultra Wide and Telephoto' },
      { term: 'Zoom', detail: '8x optical-quality in and up to 40x digital' },
      { term: 'Battery', detail: 'Up to 39 hours of video playback, per Apple' },
      { term: 'Weight', detail: '233 g (8.22 oz)' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A vapor chamber, which is new for this design',
        body: 'Apple says the phone has an Apple-designed vapor chamber laser-welded into the aluminum chassis with deionized water sealed inside, moving heat away from the A19 Pro and into the unibody. Apple attributes up to 40% better sustained performance than the previous generation to the chip paired with that chamber \u2014 a claim about long sessions rather than peak speed.',
      },
      {
        heading: 'Key features explained',
        title: 'Three 48 MP cameras instead of three different sensors',
        body: 'Apple calls it a 48 MP Pro Fusion camera system: a main camera at 24 mm and f/1.78, an ultra wide at 13 mm and f/2.2 with a 120-degree field of view, and a telephoto at 100 mm and f/2.8 on a tetraprism design with 3D sensor-shift stabilisation. The same main sensor also produces a 12 MP 48 mm 2x shot, and the telephoto produces a 12 MP 200 mm 8x shot.',
      },
      {
        heading: 'Key features explained',
        title: 'Video aimed at people who finish in an editor',
        body: 'Apple lists 4K Dolby Vision at up to 120 fps on the Fusion Main camera, slo-mo at 4K up to 120 fps and 1080p up to 240 fps, and ProRes up to 4K at 120 fps with external recording, alongside ProRes RAW, Apple Log 2, ACES and Genlock. Cinematic mode reaches 4K at 30 fps and Action mode 2.8K at 60 fps.',
      },
      {
        heading: 'Key features explained',
        title: 'Charging, in three numbers',
        body: 'Apple rates the battery at up to 39 hours of video playback and up to 35 hours of streamed video. Charging is up to 50% in 20 minutes with a 40 W-or-higher adapter and a USB-C cable, or up to 50% in 30 minutes on MagSafe with a 30 W-or-higher adapter, with MagSafe and Qi2 wireless charging at up to 25 W.',
      },
    ],
    deepDive: [
      {
        heading: 'Display, size and the Always-On panel',
        paragraphs: [
          'At 6.9 inches and 460 ppi, this is the largest and sharpest display Apple ships in the 17 Pro generation, with ProMotion adapting the refresh rate up to 120 Hz and an Always-On mode that keeps information visible without waking the phone. Those are the two features that make the size usable rather than merely large.',
          'The body measures 163.4 by 78.0 by 8.75 mm at 233 g, in an aluminum unibody with Ceramic Shield 2 on the front and Ceramic Shield on the back. That is a two-handed device for most people, which is the trade for the screen and the battery.',
        ],
      },
      {
        heading: 'The camera system, zoom by zoom',
        paragraphs: [
          'Apple\u2019s optical-quality language is doing specific work here: the main camera covers 1x at 24 mm and produces a 2x shot at 48 mm, while the telephoto covers 4x at 100 mm and produces an 8x shot at 200 mm. The result is an 8x optical-quality zoom in, a 16x optical-quality range across the three cameras, and digital zoom to 40x on top of that.',
          'The front camera is an 18 MP Center Stage sensor at f/1.9 with autofocus, which Apple lists with 4K Dolby Vision video up to 60 fps and ProRes recording up to 4K at 60 fps with external recording. The macro, time-lapse and Night mode time-lapse modes sit alongside them; the last of those is worth knowing about because it is the mode that benefits most from the vapor chamber during long exposures.',
        ],
        table: {
          head: ['Camera, per Apple', 'Sensor', 'Focal length', 'Aperture'],
          rows: [
            ['Fusion Main', '48 MP', '24 mm', 'f/1.78'],
            ['Fusion Ultra Wide', '48 MP', '13 mm, 120 degrees', 'f/2.2'],
            ['Fusion Telephoto', '48 MP', '100 mm, 4x', 'f/2.8'],
            ['Front, Center Stage', '18 MP', 'Not stated by Apple', 'f/1.9'],
          ],
        },
      },
      {
        heading: 'Battery and charging in practice',
        paragraphs: [
          'Apple\u2019s headline is up to 39 hours of video playback, with up to 35 hours for streamed video, and it does not publish an audio-playback figure on the US technology-specifications page for this model. As always those are Apple\u2019s ratings under set conditions, so your own number will track how much screen time and camera time the day contains.',
          'Charging divides into wired and wireless. Wired, Apple quotes up to 50% in 20 minutes with a 40 W-or-higher adapter; on MagSafe, up to 50% in 30 minutes with a 30 W-or-higher adapter, with wireless charging peaking at 25 W on MagSafe or Qi2. The adapter and cable are what a listing will not tell you, so they are worth checking with the order.',
        ],
      },
      {
        heading: 'Connectivity, SIMs and Apple Intelligence',
        paragraphs: [
          'The port is USB-C with USB 3 support up to 10 Gb/s and DisplayPort, which is the detail that matters if you move ProRes files off the phone rather than over the air. Wireless is Wi-Fi 7 with 2x2 MIMO, Bluetooth 6, Thread for smart-home accessories, and 5G including sub-6GHz and mmWave.',
          'US models use dual eSIM and Apple states they are not compatible with physical SIM cards. On the software side, Apple highlighted Live Translation for text and audio across Messages, FaceTime and Phone, and visual intelligence for acting on what is on screen, and it describes Apple Intelligence as beta with feature and language availability that may vary.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the iPhone 17 Pro Max, and who should skip it',
      should: [
        'You want the largest iPhone display with ProMotion and an Always-On screen.',
        'You shoot video seriously and want ProRes, Apple Log 2 and 4K at 120 fps.',
        'You need optical-quality reach beyond 4x without giving up the wide cameras.',
        'You want Apple\u2019s longest video-playback rating in this generation.',
      ],
      skip: [
        'You always want Apple\u2019s newest generation: the current line-up page lists the iPhone 18 Pro, not this model.',
        'You need a physical SIM card slot \u2014 US models are dual eSIM only.',
        'You want a phone you can comfortably use one-handed at 233 g and 6.9 inches.',
        'You need a published audio-playback battery figure, which Apple does not list for this model.',
      ],
    },
    useCases: [
      {
        heading: 'Where the iPhone 17 Pro Max fits',
        cards: [
          {
            title: 'Video on the move',
            body: 'ProRes up to 4K at 120 fps with external recording, 4K Dolby Vision, and a USB-C port rated to 10 Gb/s for getting the files off the phone.',
          },
          {
            title: 'Photography across distances',
            body: 'Three 48 MP sensors covering 13 mm to 100 mm, with 8x optical-quality zoom and up to 40x digital on top.',
          },
          {
            title: 'Long days away from a charger',
            body: 'Up to 39 hours of video playback per Apple, with up to 50% back in 20 minutes on a 40 W-or-higher adapter.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Apple iPhone 17 Pro Max pros and cons',
      pros: [
        '6.9-inch OLED Super Retina XDR at up to 120 Hz with Always-On',
        'A19 Pro with a 6-core CPU, 6-core GPU and 16-core Neural Engine',
        'Three 48 MP rear cameras with an 8x optical-quality zoom',
        'Up to 39 hours of video playback and up to 50% charge in 20 minutes',
        'IP68 to 6 metres, with Ceramic Shield 2 on the front',
        'A vapor chamber Apple says improves sustained performance',
      ],
      cons: [
        'No longer in Apple\u2019s current iPhone line-up',
        '233 g and 6.9 inches make it a two-handed phone',
        'US models are dual eSIM with no physical SIM support',
        'Apple publishes no audio-playback hour figure for this model',
        'Battery and charging numbers are Apple ratings rather than independent measurements',
      ],
    },
    buyingTips: {
      heading: 'Buying the iPhone 17 Pro Max in the US',
      paragraphs: [
        'Since Apple\u2019s line-up page has moved on to the iPhone 18 Pro, the useful question is not whether this phone is current but whether it does the job you need at the storage tier you want. The camera system, the display and the A19 Pro are unchanged by the arrival of a newer model, and Apple\u2019s technical-specifications page for it remains the reference \u2014 so compare the specification, not the generation number.',
        'Two practical points before ordering. Storage is the only hardware variable a listing changes, running from 256 GB to 2 TB, so pick the tier deliberately: ProRes footage at 4K is what eats capacity fastest. And because US models are dual eSIM with no physical SIM tray, set the phone up with your carrier\u2019s eSIM process rather than expecting to move a card across.',
      ],
    },
    faqs: [
      {
        question: 'What chip does the iPhone 17 Pro Max use?',
        answer:
          'The A19 Pro, which Apple lists as a 6-core CPU with two performance and four efficiency cores, a 6-core GPU with Neural Accelerators, and a 16-core Neural Engine.',
      },
      {
        question: 'How big is the iPhone 17 Pro Max display?',
        answer:
          '6.9 inches diagonally on an OLED Super Retina XDR panel at 2868 x 1320 and 460 ppi, with ProMotion adapting the refresh rate up to 120 Hz and an Always-On display.',
      },
      {
        question: 'Does the iPhone 17 Pro Max have a physical SIM slot?',
        answer:
          'No. Apple states that US models use dual eSIM and are not compatible with physical SIM cards.',
      },
      {
        question: 'How much zoom does the iPhone 17 Pro Max have?',
        answer:
          'Apple specifies 8x optical-quality zoom in, 2x optical zoom out, a 16x optical-quality zoom range and digital zoom up to 40x. The telephoto is a 48 MP sensor at 100 mm (4x), which also produces a 12 MP 200 mm 8x shot.',
      },
      {
        question: 'How long does the iPhone 17 Pro Max battery last?',
        answer:
          'Apple rates it at up to 39 hours of video playback and up to 35 hours of streamed video playback. Apple does not publish an audio-playback figure for this model on its US technology-specifications page.',
      },
      {
        question: 'How fast does the iPhone 17 Pro Max charge?',
        answer:
          'Apple quotes up to 50% in 20 minutes with a 40 W-or-higher adapter and a USB-C cable, or up to 50% in 30 minutes on MagSafe with a 30 W-or-higher adapter. Wireless charging reaches 25 W on MagSafe or Qi2.',
      },
      {
        question: 'Is the iPhone 17 Pro Max still sold by Apple?',
        answer:
          'Apple\u2019s current iPhone line-up page lists the iPhone 18 Pro, iPhone Air, iPhone 17 and iPhone 17e, and does not include the iPhone 17 Pro Max, so Apple does not present it as a current model. Its technical-specifications page for the model is still published.',
      },
      {
        question: 'Is the iPhone 17 Pro Max waterproof?',
        answer:
          'It carries an IP68 rating under IEC 60529, which Apple specifies as a maximum depth of 6 metres for up to 30 minutes in laboratory conditions.',
      },
    ],
    links: [
      {
        label: 'Smartphones',
        href: '/shop/smartphones',
        description: 'Every phone the store carries.',
      },
      {
        label: 'iPad Air 11-inch (M3) spec sheet',
        href: '/quick-look/apple-ipad-air-11-m3',
        description: 'The Apple tablet spec sheet, if you are pairing the two.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'vivo-x300-pro': {
    productName: 'vivo X300 Pro',
    heading: 'vivo X300 Pro specs, features and buying guide',
    lead: 'The vivo X300 Pro is a camera-first flagship: a 6.78-inch AMOLED display with an LTPO refresh rate between 1 and 120 Hz, a MediaTek Dimensity 9500, and three ZEISS-branded rear cameras led by a 200 MP telephoto. It suits someone who wants long-range reach and a big battery, and who is ready to look past a US-market gap.',
    overview: [
      'The camera hardware is the reason this phone exists in its segment. vivo lists a 50 MP main camera on a Sony LYT-828 sensor at f/1.57, a 50 MP ultra wide on a JN1 sensor at f/2.0, and a 200 MP telephoto on an HPB sensor at f/2.67 with 3.5x optical zoom and optical stabilisation, all three branded under ZEISS.',
      'The rest of the specification is current-flagship work: a 6.78-inch AMOLED at 2800 x 1260 and 452 ppi with 4,500-nit local peak brightness, 16 GB of LPDDR5X Ultra memory with 512 GB of UFS 4.1 storage, and a 6,510 mAh battery charged at 90 W over a cable or 40 W on a pad.',
      'One thing has to be said plainly, and vivo\u2019s own site is the source for it. vivo\u2019s official country selector does not list the United States, and no vivo US sales or support listing for the X300 Pro was found. It is sold in vivo\u2019s global, India and Europe markets. Everything below is vivo\u2019s published data, and where vivo does not state a value, this sheet leaves it out rather than filling it in.',
    ],
    priceSection: {
      heading: 'What to check before you buy the vivo X300 Pro',
      paragraphs: [
        'The market is the first question, because it changes the rest of the decision. vivo sells the X300 Pro through its global, India and Europe channels, and its country selector does not include the United States, so a US buyer is looking at an import. That affects how the phone is serviced, which radio bands the version you buy covers, and which accessories and regional software it ships with.',
        'The second thing to check is the battery figure, because vivo publishes two. Its global and India specification pages list 6,510 mAh typical and state that the figure applies to markets outside Europe, while vivo\u2019s Europe page lists 5,440 mAh typical for the same model name. Whichever region you are buying from, that is the number your device is built to.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '6.78-inch AMOLED, 2800 x 1260 at 452 ppi' },
      { term: 'Refresh rate', detail: 'LTPO, adaptive 1-120 Hz' },
      { term: 'Chipset', detail: 'MediaTek Dimensity 9500' },
      { term: 'Memory and storage', detail: '16 GB LPDDR5X Ultra with 512 GB UFS 4.1' },
      { term: 'Telephoto', detail: '200 MP ZEISS APO at f/2.67 with 3.5x optical zoom' },
      { term: 'Battery', detail: '6,510 mAh typical outside Europe, per vivo' },
      { term: 'Charging', detail: '90 W wired FlashCharge and 40 W wireless' },
      { term: 'Durability', detail: 'IP68 and IP69' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 200 MP telephoto with ZEISS branding',
        body: 'The long camera is the standout: a 200 MP sensor at f/2.67 with autofocus, optical image stabilisation and 3.5x optical zoom, which vivo markets under the ZEISS APO name. A sensor that dense at that focal length is unusual, and the optical zoom figure is credited to vivo\u2019s India specification page rather than inferred from the lens.',
      },
      {
        heading: 'Key features explained',
        title: 'The main camera is stabilised, not just big',
        body: 'vivo calls the main camera a ZEISS Gimbal-Grade 50 MP module on a Sony LYT-828 sensor at f/1.57 with optical image stabilisation. It is the widest aperture in the system, which is what makes it the low-light default; the ultra wide sits at f/2.0 with autofocus and a 119-degree view.',
      },
      {
        heading: 'Key features explained',
        title: 'A battery with two official figures',
        body: 'vivo lists 6,510 mAh typical for markets outside Europe and 5,440 mAh typical on its Europe page. Charging is 90 W wired FlashCharge and 40 W wireless on both. Publishing both figures rather than one is the reason this sheet lists them separately instead of picking a favourite.',
      },
      {
        heading: 'Key features explained',
        title: 'IP68 and IP69, which are not the same thing',
        body: 'vivo rates the X300 Pro to both standards. IP68 covers dust and immersion; IP69 covers protection against high-pressure, high-temperature water jets. Together they describe a phone built for wet conditions, though neither rating is a licence to take it swimming.',
      },
    ],
    deepDive: [
      {
        heading: 'The camera system, sensor by sensor',
        paragraphs: [
          'vivo\u2019s specification pages are specific about two of the three sensors and silent about the third maker, which is worth passing on rather than papering over. The main camera is a Sony LYT-828, the ultra wide is a JN1 and the telephoto is identified as an HPB; vivo does not name the maker of the HPB on the pages reviewed.',
          'The front camera is a 50 MP JN1 at f/2.0 with autofocus and ZEISS branding, which is a higher-resolution selfie camera than most flagships carry. Between them, the four cameras cover 119 degrees at the wide end and 3.5x optical at the long end.',
        ],
        table: {
          head: ['Camera, per vivo', 'Sensor', 'Aperture', 'Notes'],
          rows: [
            ['Main, 50 MP', 'Sony LYT-828', 'f/1.57', 'ZEISS Gimbal-Grade, optical stabilisation'],
            ['Ultra wide, 50 MP', 'JN1', 'f/2.0', 'Autofocus, 119 degrees'],
            ['Telephoto, 200 MP', 'HPB', 'f/2.67', 'ZEISS APO, 3.5x optical'],
            ['Front, 50 MP', 'JN1', 'f/2.0', 'Autofocus, 92 degrees, ZEISS'],
          ],
        },
      },
      {
        heading: 'Display, brightness and what 452 ppi buys you',
        paragraphs: [
          'The panel is a 6.78-inch AMOLED at 2800 x 1260, which vivo measures at 452 ppi, with an LTPO refresh rate adapting between 1 and 120 Hz. LTPO is the reason a phone this size can hold a high refresh rate without draining the battery during a static screen, because the display drops to 1 Hz when nothing is moving.',
          'vivo also publishes a 4,500-nit local peak brightness figure. As with every peak number, it describes small highlights rather than a full-screen white, so read it as outdoor legibility. The body is 161.98 by 75.48 by 7.99 mm at 226 g, which is thin for the battery inside it.',
        ],
      },
      {
        heading: 'Software, connectivity and the small omissions',
        paragraphs: [
          'The operating system is OriginOS 6 on Android 16, with a 3D ultrasonic fingerprint sensor, Wi-Fi 6 and Wi-Fi 7, Bluetooth 6.0, NFC, USB 3.2 Gen 1 and an infrared blaster. vivo lists Hi-Fi audio as not supported and FM as not supported, and states that storage is not expandable, so the 512 GB in the reviewed configuration is what you get.',
          'One practical detail belongs in a buying guide rather than a footnote: vivo says the phone supports Bluetooth and digital USB-C earphones but not analogue wired earphones, and that 3.5 mm analogue headphones need a separately purchased USB-C adapter with a built-in DAC. If you still use wired headphones, that is an extra item to plan for.',
        ],
      },
      {
        heading: 'Where the X300 Pro fits against its own family and the US market',
        paragraphs: [
          'vivo positions the X300 Pro as the camera-led option in its X300 line, and the specification backs that up: a 200 MP telephoto is the part most phones in this class do not have. If you compare it with other flagships, compare the optical zoom factors and aperture sizes, because those are the figures the manufacturers publish and the ones that change what a photo looks like.',
          'The market question is separate from the hardware. vivo\u2019s country selector omits the United States, and its international-warranty eligibility page does not cover the US either, so a US buyer is importing. That is not a reason to avoid the phone, but it is a reason to check the version, the bands and the support path before ordering rather than after.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the vivo X300 Pro, and who should skip it',
      should: [
        'You want long-range reach from a 200 MP telephoto with 3.5x optical zoom.',
        'You shoot in low light and want the widest aperture in the system as your main camera.',
        'You want a large battery and fast charging: 6,510 mAh with 90 W wired outside Europe.',
        'You are comfortable importing, and you have checked the version and its bands.',
      ],
      skip: [
        'You need a phone sold and supported in the US \u2014 vivo\u2019s country selector does not list it.',
        'You want expandable storage, which vivo states is not supported.',
        'You use 3.5 mm analogue headphones without wanting a USB-C DAC adapter.',
        'You need the battery figure to be the same in every market; vivo publishes two.',
      ],
    },
    useCases: [
      {
        heading: 'Where the X300 Pro fits',
        cards: [
          {
            title: 'Long-range photography',
            body: 'A 200 MP telephoto at 3.5x optical and a stabilised 50 MP main camera cover everything between 119 degrees and a compressed portrait.',
          },
          {
            title: 'Travel and full days out',
            body: 'A 6,510 mAh battery with 90 W wired charging, plus IP68 and IP69 protection against rain and spray.',
          },
          {
            title: 'Video and calls',
            body: 'A 50 MP autofocus front camera and Wi-Fi 7 with Bluetooth 6.0, in a 7.99 mm body that weighs 226 g.',
          },
        ],
      },
    ],
    pros: {
      heading: 'vivo X300 Pro pros and cons',
      pros: [
        '200 MP ZEISS APO telephoto with 3.5x optical zoom and optical stabilisation',
        '50 MP main camera on a Sony LYT-828 sensor at f/1.57',
        '6.78-inch AMOLED with an LTPO 1-120 Hz refresh rate',
        'Dimensity 9500 with 16 GB of LPDDR5X Ultra memory and 512 GB of UFS 4.1 storage',
        '6,510 mAh with 90 W wired and 40 W wireless charging outside Europe',
        'IP68 and IP69 ratings, and a 3D ultrasonic fingerprint sensor',
      ],
      cons: [
        'vivo\u2019s country selector does not list the United States',
        'Two different official battery figures depending on region',
        'No expandable storage, per vivo',
        'No speaker configuration is published for this model',
        'Analogue wired earphones need a separately purchased USB-C adapter with a DAC',
      ],
    },
    buyingTips: {
      heading: 'Buying the vivo X300 Pro',
      paragraphs: [
        'Work out the region first. vivo\u2019s site divides its products by market, and the X300 Pro is listed for its global, India and Europe channels. The version you buy decides the battery capacity you get, because vivo publishes 6,510 mAh outside Europe and 5,440 mAh on its Europe page, and it also decides which bands the phone supports \u2014 something neither this page nor vivo\u2019s global specification can settle for your carrier.',
        'Then decide whether the camera is worth the compromises. You are buying a 200 MP telephoto with 3.5x optical zoom, a stabilised 50 MP main camera and a 6,510 mAh battery in a 7.99 mm body; in exchange you take no expandable storage, no published speaker configuration, and a wired-headphone situation that needs an adapter. If the camera is not the reason, a mainstream US-market phone will be simpler to own.',
      ],
    },
    faqs: [
      {
        question: 'Is the vivo X300 Pro sold in the US?',
        answer:
          'No vivo US sales or support listing for the X300 Pro was found, and vivo\u2019s official country selector does not list the United States. The model is listed for vivo\u2019s global, India and Europe markets.',
      },
      {
        question: 'What is the X300 Pro battery capacity?',
        answer:
          'vivo publishes two figures: 6,510 mAh typical for markets outside Europe, and 5,440 mAh typical on its Europe specification page. Both versions are listed with 90 W wired FlashCharge and 40 W wireless charging.',
      },
      {
        question: 'How much optical zoom does the X300 Pro have?',
        answer:
          '3.5x optical on the 200 MP ZEISS APO telephoto, which vivo specifies at f/2.67 with autofocus and optical image stabilisation.',
      },
      {
        question: 'What chip does the vivo X300 Pro use?',
        answer:
          'The MediaTek Dimensity 9500, an 8-core chipset, paired in the configuration vivo publishes with 16 GB of LPDDR5X Ultra memory and 512 GB of UFS 4.1 storage.',
      },
      {
        question: 'Does the vivo X300 Pro support a microSD card?',
        answer: 'No. vivo states that expandable storage is not supported on this model.',
      },
      {
        question: 'Is the X300 Pro waterproof?',
        answer:
          'It carries both IP68 and IP69 ratings. IP68 covers dust and immersion, while IP69 covers protection against high-pressure, high-temperature water jets.',
      },
      {
        question: 'Can I use wired headphones with the X300 Pro?',
        answer:
          'Only digital USB-C earphones directly. vivo states that analogue 3.5 mm earphones need a separately purchased USB-C adapter with a built-in DAC.',
      },
      {
        question: 'How fast does the vivo X300 Pro charge?',
        answer:
          'vivo lists 90 W wired FlashCharge and 40 W wireless charging. vivo does not publish a charging-time figure on the specification pages reviewed for this sheet.',
      },
    ],
    links: [
      {
        label: 'Smartphones',
        href: '/shop/smartphones',
        description: 'Every phone the store carries.',
      },
      {
        label: 'Galaxy S26 Ultra spec sheet',
        href: '/quick-look/samsung-galaxy-s26-ultra',
        description: 'A US-market flagship spec sheet to compare it with.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'apple-ipad-air-11-m3': {
    productName: 'iPad Air 11-inch (M3)',
    heading: 'Apple iPad Air 11-inch (M3) specs, features and buying guide',
    lead: 'The 11-inch iPad Air with the M3 chip is the middle of Apple\u2019s tablet range: a Liquid Retina display at 264 ppi, 8 GB of memory, Apple Pencil Pro support and a front camera that finally sits in the landscape edge. It suits people who want one light device for notes, reading, video and light work rather than a laptop.',
    overview: [
      'Apple introduced this model on 4 March 2025, with devices arriving from 12 March. The display measures 10.86 inches diagonally as a rectangle, which Apple markets as 11 inches, at 2360 x 1640 and 264 ppi with 500 nits of brightness, P3 wide colour, True Tone, full lamination and an antireflective coating.',
      'Inside are the M3 with an 8-core CPU split between four performance and four efficiency cores, a 9-core GPU and a 16-core Neural Engine, plus 8 GB of memory. Storage runs from 128 GB to 1 TB, and the whole thing weighs 460 g at 6.1 mm thick.',
      'Two facts shape a purchase. Apple\u2019s current iPad Air page now promotes the M4 generation, so the M3 model this sheet describes is a previous generation even though Apple\u2019s technical-specifications page for it is live. And Apple lists a 20 W USB-C power adapter in the box, with no faster charging figure published. Everything below is Apple\u2019s own data, named in the sources note on this page.',
    ],
    priceSection: {
      heading: 'What to check before you buy the iPad Air 11-inch (M3)',
      paragraphs: [
        'Start with the generation question, because it changes the comparison. Apple\u2019s current iPad Air page promotes the M4 model, and the M3 remains documented on Apple Support. That means the specification on this page is accurate for the model named, and it also means checking what the newer generation changed before deciding that the older one is the bargain.',
        'The Pencil is the other thing to settle, and it is not a small one on a tablet. This iPad Air takes Apple Pencil Pro and Apple Pencil (USB-C), which are two different products with different features, and neither ships in the box. The keyboard is a third purchase: Apple lists the Magic Keyboard for iPad Air as the compatible option. Between a Pencil and a keyboard the accessories can matter as much as the storage tier.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '11-inch Liquid Retina, 2360 x 1640 at 264 ppi, 500 nits' },
      { term: 'Chip', detail: 'Apple M3: 8-core CPU, 9-core GPU, 16-core Neural Engine' },
      { term: 'Memory', detail: '8 GB' },
      { term: 'Storage', detail: '128 GB, 256 GB, 512 GB or 1 TB' },
      { term: 'Front camera', detail: 'Landscape 12 MP Center Stage at f/2.0' },
      { term: 'Battery', detail: '28.93 Wh, up to 10 hours of web surfing or video' },
      { term: 'Port', detail: 'USB-C with USB 3 support up to 10 Gb/s' },
      { term: 'Weight', detail: '460 g (1.01 lb)' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'The front camera moved to the landscape edge',
        body: 'The front camera is a 12 MP Center Stage sensor at f/2.0, and Apple\u2019s connector diagram places it at the right of the display in landscape. That is the orientation a video call actually happens in when the tablet is propped on a keyboard, and it is the change that matters most for anyone who spends the day on calls.',
      },
      {
        heading: 'Key features explained',
        title: 'An M3 rather than a mobile chip',
        body: 'The M3 is the same silicon family Apple puts in Macs, listed here with an 8-core CPU, a 9-core GPU and a 16-core Neural Engine, paired with 8 GB of memory. That combination is what lets a tablet this thin run tablet apps and desktop-class software without the usual compromise.',
      },
      {
        heading: 'Key features explained',
        title: 'Apple Pencil Pro and Magic Keyboard support',
        body: 'Apple lists Apple Pencil Pro and Apple Pencil (USB-C) as compatible, and the Magic Keyboard for iPad Air as the keyboard option. Pencil Pro adds the squeeze and barrel-roll style interactions that the USB-C Pencil does not have, so the two are not interchangeable if those matter to your workflow.',
      },
      {
        heading: 'Key features explained',
        title: 'USB-C at USB 3 speed',
        body: 'The port is USB-C with USB 3 support up to 10 Gb/s, which is worth noting because plenty of tablets make you choose between a modern connector and a fast one. It is the same speed class Apple quotes on its phones, and it makes external drives and card readers usable rather than painful.',
      },
    ],
    deepDive: [
      {
        heading: 'The display, and what 500 nits means day to day',
        paragraphs: [
          'Apple specifies 500 nits of brightness on a 2360 x 1640 panel at 264 ppi, with P3 wide colour, True Tone, full lamination and an antireflective coating. The lamination is the part that changes how the tablet feels in use: it removes the visible gap between the glass and the picture, which is why the screen reads as closer to your finger than an entry-level iPad\u2019s.',
          'Brightness is the honest limit. 500 nits is comfortable indoors and adequate in shade, and it is well below what Apple\u2019s phone panels reach. If you plan to use the tablet outdoors in direct sun, compare that figure with whatever else you are considering.',
        ],
      },
      {
        heading: 'Battery, charging and the adapter in the box',
        paragraphs: [
          'The battery is a 28.93-watt-hour unit that Apple rates at up to 10 hours of web surfing on Wi-Fi or video watching, and at up to 9 hours of web surfing on cellular models. Those are Apple\u2019s own figures under set conditions, and like all tablet numbers they move with screen brightness and with how much you use the Pencil.',
          'Apple lists a 20 W USB-C power adapter in the box and publishes no faster-charging figure for this model on the technical-specifications page, so there is no fast-charge promise to compare against. Charging through a computer\u2019s USB-C port is also documented, which is useful when travelling with a laptop rather than a wall adapter.',
        ],
      },
      {
        heading: 'Storage tiers, and why 128 GB is the wrong end for some buyers',
        paragraphs: [
          'Storage runs from 128 GB to 1 TB across four tiers: 128 GB, 256 GB, 512 GB or 1 TB. Because the memory is fixed at 8 GB on every tier, the storage is the only thing the extra spend buys \u2014 which is worth knowing, because it is easy to assume a larger tier also means a faster device.',
          'The tier that makes sense depends on what you put on it. Video editing, downloaded shows and offline maps are what consume a tablet, and none of those can be solved later without replacing the device. If you are unsure, 256 GB is the tier that avoids the 128 GB question entirely; if the tablet is mostly a screen for streaming and notes, 128 GB stays workable.',
        ],
      },
      {
        heading: 'Where it sits in Apple\u2019s range now',
        paragraphs: [
          'Apple\u2019s current iPad Air product page promotes the M4 generation, and the M3 remains in Apple\u2019s model comparison and on Apple Support. That is a normal lifecycle for a tablet: the hardware stays documented and supported, and the marketing moves on. For a buyer the practical consequence is that a spec-sheet comparison across generations is now necessary rather than optional.',
          'The fixed points in this model are the 10.86-inch display, the M3 and its 8 GB of memory, the landscape front camera, the two Pencil options, the Magic Keyboard, Wi-Fi 6E, Bluetooth 5.3, USB 3 speeds over USB-C, Touch ID in the top button, and 460 g at 6.1 mm. Those are what you are buying, whichever generation number is on the box.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the iPad Air 11-inch (M3), and who should skip it',
      should: [
        'You want a light tablet for notes and sketching, with Apple Pencil Pro support.',
        'You take a lot of video calls and want the front camera in the landscape edge.',
        'You want desktop-class silicon in a 460 g body rather than an entry-level tablet chip.',
        'You move files: USB-C at USB 3 speeds up to 10 Gb/s is unusual at this size.',
      ],
      skip: [
        'You always want Apple\u2019s current generation \u2014 the iPad Air page now promotes the M4 model.',
        'You need a Pencil or a keyboard in the box: neither is included.',
        'You want more than 8 GB of memory, which Apple does not offer on this model.',
        'You need water or dust protection, which Apple does not rate for the iPad Air.',
      ],
    },
    useCases: [
      {
        heading: 'Where the iPad Air 11-inch (M3) fits',
        cards: [
          {
            title: 'Study and note-taking',
            body: 'Apple Pencil Pro support with a laminated 264 ppi display, in a tablet that weighs 460 g and is 6.1 mm thick.',
          },
          {
            title: 'Video calls and remote work',
            body: 'A landscape 12 MP Center Stage front camera, plus a Magic Keyboard for iPad Air when you want a real keyboard.',
          },
          {
            title: 'Reading, streaming and travel',
            body: 'Up to 10 hours of web surfing or video per Apple, with charging over USB-C from a wall adapter or a laptop.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Apple iPad Air 11-inch (M3) pros and cons',
      pros: [
        'Apple M3 with an 8-core CPU, 9-core GPU and 16-core Neural Engine',
        '11-inch Liquid Retina display at 2360 x 1640, 264 ppi and 500 nits',
        'Landscape 12 MP Center Stage front camera',
        'Apple Pencil Pro and Apple Pencil (USB-C) support',
        'USB-C with USB 3 support up to 10 Gb/s',
        '460 g and 6.1 mm, with Wi-Fi 6E and Bluetooth 5.3',
      ],
      cons: [
        'No longer the current generation: Apple\u2019s iPad Air page promotes the M4 model',
        'Memory is fixed at 8 GB on every storage tier',
        'A 20 W adapter is listed in the box, with no faster-charging figure published',
        'No water or dust resistance rating is stated by Apple',
        'Pencil and keyboard are separate purchases',
      ],
    },
    buyingTips: {
      heading: 'Buying the iPad Air 11-inch (M3) in the US',
      paragraphs: [
        'Decide the accessories with the tablet rather than after it, because they are the difference between a tablet and a work device here. Apple Pencil Pro and Apple Pencil (USB-C) are both supported but are not the same product, and the Magic Keyboard for iPad Air is a third item. If you are buying this as a laptop replacement, budget for all three and compare the total against a laptop.',
        'Then pick storage on what you will actually store. Memory is 8 GB on every tier, so the money buys capacity alone: 128 GB suits streaming and notes, while video, downloads and large app libraries push you to 256 GB or beyond. And because Apple\u2019s current iPad Air page now promotes the M4 generation, check what changed in it before deciding the M3 is the value option \u2014 the specification above is the honest baseline for the comparison.',
      ],
    },
    faqs: [
      {
        question: 'What chip does the iPad Air 11-inch (M3) use?',
        answer:
          'Apple\u2019s M3, listed with an 8-core CPU split between four performance and four efficiency cores, a 9-core GPU and a 16-core Neural Engine, alongside 8 GB of memory.',
      },
      {
        question: 'How big is the iPad Air 11-inch (M3) screen?',
        answer:
          'Apple markets it as 11 inches and lists the display as 10.86 inches diagonally as a rectangle, at 2360 x 1640 and 264 ppi, with 500 nits of brightness.',
      },
      {
        question: 'Does the iPad Air 11-inch (M3) work with Apple Pencil Pro?',
        answer:
          'Yes, and with Apple Pencil (USB-C) as well. Neither is included in the box, and the two Pencils have different features, so pick deliberately.',
      },
      {
        question: 'What is the battery life of the iPad Air 11-inch (M3)?',
        answer:
          'Apple rates the 28.93-watt-hour battery at up to 10 hours of web surfing on Wi-Fi or video watching, and up to 9 hours of web surfing on cellular models.',
      },
      {
        question: 'How much storage does the iPad Air 11-inch (M3) come with?',
        answer:
          '128 GB, 256 GB, 512 GB or 1 TB. Memory is 8 GB on every tier, so storage is the only thing the larger tiers add.',
      },
      {
        question: 'Is a charger included with the iPad Air 11-inch (M3)?',
        answer:
          'Apple lists a 20 W USB-C power adapter in the box. The technical-specifications page states no faster-charging figure for this model.',
      },
      {
        question: 'Is the iPad Air 11-inch (M3) waterproof?',
        answer: 'Apple states no water or dust resistance rating for the iPad Air, so treat it as a device to keep away from water.',
      },
      {
        question: 'Is the iPad Air 11-inch (M3) still sold by Apple?',
        answer:
          'Apple\u2019s current iPad Air page promotes the M4 generation, so the M3 is a previous generation. Apple still publishes its technical specifications and lists it in the iPad comparison tool.',
      },
    ],
    links: [
      {
        label: 'Laptops & PCs',
        href: '/shop/laptops',
        description: 'Tablets, laptops and desktop PCs the store carries.',
      },
      {
        label: 'iPhone 17 Pro Max spec sheet',
        href: '/quick-look/apple-iphone-17-pro-max',
        description: 'The Apple phone spec sheet, if you are pairing the two.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  // Announcement-only page: no purchase panel, no affiliate disclosure, and the
  // prices in this copy are the figures Apple announced on October 13, 2026 —
  // attributed to Apple, dated, and marked as before tax and shipping. They are
  // not a live price and not a price this store is paid on.
  'apple-homeview-smart-display': {
    productName: 'Apple HomeView',
    heading: 'Apple HomeView specs, features and buying guide',
    lead: 'Apple HomeView is Apple’s first smart display: a 7-inch Liquid Retina screen running Siri AI on the A18 chip, either on a domed speaker base for a tabletop or as a flat panel on a wall. Apple’s announced US price is $299 for both models, Apple opened pre-orders on October 13, 2026, and its buy page lists availability starting November 13, 2026. This page covers both versions, what each one really costs to set up, and the facts Apple has not published yet.',
    overview: [
      'HomeView is the screen part of Apple’s smart home push. The tabletop version puts the display on a domed speaker base with a stainless steel hinge, so it can be tilted for a counter, a nightstand or a side table, and it comes in four colors — silver, starlight, rose pink and space gray, each with a matching cable. The wall-mounted version is a separate model, offered in space gray and silver, that attaches to a wall through a purpose-built mount from Schneider Home.',
      'Both run Siri AI, an entirely new version of Siri powered by Apple Intelligence. Apple’s own framing is that Siri AI brings broad world knowledge to a shared screen, and that a paired iPhone or iPad adds personal context — calendar, messages, playlists and the like — for the person the display recognizes. HomeView can recognize up to six people, and each of them gets their own Home Screen with their own apps and widgets. Guests and unrecognized users can still control accessories, check the weather, set timers and play music without touching anyone’s personal content.',
      'The display is the part Apple emphasizes for rooms. It is a 7-inch Liquid Retina panel that goes from 500 nits in a bright kitchen down to 0.3 nits, Apple’s lowest minimum, for a bedside table, with True Tone adjusting to the light in the room. The interface itself adapts to distance, showing less detail across the room and more as you walk up to it. Audio is the other half: two custom full-range drivers sit in the display, and the base carries a down-firing woofer plus two force-cancelling passive radiators. The wall-mounted version uses two drivers with computational audio tuned for on-wall placement.',
      'Everything on this page comes from Apple’s announcement, its product page and its technical specifications, all read in October 2026. We do not test products, so what follows is what Apple documents — not a hands-on verdict — and anything Apple has not published is called out as missing rather than estimated.',
    ],
    priceSection: {
      heading: 'Apple HomeView price and the full setup cost',
      paragraphs: [
        'Apple announced a US price of $299 for Apple HomeView and $299 for Apple HomeView (Wall Mounted) on October 13, 2026. Those are Apple’s announced US launch prices, before tax and shipping, and they are the figures this page uses: this site does not sell HomeView, so there is no live price to watch here and no affiliate link on this page. Orders are placed on Apple’s own store, which is where the button above the specifications points.',
        'The tabletop version is the simpler purchase. Apple’s technical-specifications page lists a 1.5 m USB-C cable and a 30W power adapter in the box alongside the display, and states that the tabletop model needs no mount — so nothing else is required to switch it on.',
        'The wall-mounted version is where a budget can move. Apple sells it with documentation only, and its specifications page states plainly that the compatible wall mount, the USB-C cable and a power adapter of at least 20W are each sold separately. Three purpose-built Schneider Home mounts fit it: Power Mount USB-C Wall Connector, Power Mount AC Wired, and Power Mount PoE Wired, which Apple says arrives in early 2027.',
        'Mount prices are “from” prices in Apple’s own wording, which is why the wall-mounted totals below are starting totals rather than a final bill: the cable and the power adapter are not in them. US prices can change, and every other country prices the same products in its own currency.',
        'Order timing, the first-wave country list and the HomePod mini 2 and Apple TV 4K prices announced alongside HomeView are covered in our Apple HomeView price and specs guide.',
      ],
      link: { href: '/blog/apple-homeview-price-release-date-features', label: 'Apple HomeView price and specs guide' },
    },
    // Rendered by the component as the semantic <dl> inside the price block, so
    // the setup totals sit where a buyer is already reading about cost. Every
    // figure is Apple's own announced figure; see this file's header note for
    // why this one guide is allowed to carry prices at all.
    keyFacts: [
        { term: 'Tabletop version', detail: '$299 — no mount needed, and Apple includes the USB-C cable and a 30W power adapter' },
        { term: 'Wall mounted + Power Mount USB-C Wall Connector', detail: '$299 + $59.95 = $358.95' },
        { term: 'Wall mounted + Power Mount AC Wired', detail: '$299 + $79.95 = $378.95' },
        { term: 'Wall mounted + Power Mount PoE Wired (early 2027)', detail: '$299 + $129.95 = $428.95' },
        { term: 'Also needed for the wall-mounted model', detail: 'A USB-C cable and a power adapter of at least 20W, each sold separately and not included in the totals above' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Siri AI that works with or without your iPhone',
        body: 'Apple puts Siri AI at the centre of HomeView, and the split matters when you are deciding. Broad world knowledge, natural back-and-forth conversation and music discovery work on the display itself, so the device is useful with nobody’s phone nearby. What a paired iPhone or iPad adds is personal context: Apple says an Apple Intelligence-enabled device lets Siri draw on your calendar, messages and apps to answer questions about your own life rather than the world’s. Conversations also sync through iCloud to the Siri app on your other Apple devices, so a question started in the kitchen can be picked up on a phone later.',
      },
      {
        heading: 'Key features explained',
        title: 'Faces built for a screen people walk past',
        body: 'HomeView is meant to sit in a busy room, so Apple ships it with faces rather than a home screen full of icons. The Photos face adds portrait-style depth so the subject stays sharp against a blurred background and can pull from a shared album, which turns the display into a photo frame the whole family can add to. The Flow face reacts to movement in the room, and Snoopy animates to the time of day, the weather and even sporting events. For the smart home there are two more: the Home Modular face for the accessories you use most, and the Home Camera face, which Apple says can stream up to nine camera feeds at once.',
      },
      {
        heading: 'Key features explained',
        title: 'A sound system in the base, not a phone speaker',
        body: 'The tabletop model carries its speakers in the base: two custom full-range drivers in the display, and a down-firing woofer with two force-cancelling passive radiators underneath, tuned in real time by computational audio. Apple supports Spatial Audio with Dolby Atmos for music and video, and AirPlay multiroom works with HomePod, Apple TV 4K and compatible speakers, so HomeView can join a whole-house audio setup. The wall-mounted model keeps two custom drivers and gets its own tuning for on-wall placement, which is the honest difference between the two versions: less bass extension, same Spatial Audio support.',
      },
      {
        heading: 'Key features explained',
        title: 'A camera and microphones aimed at the room',
        body: 'The 12MP Center Stage camera keeps people framed during FaceTime calls even as they move around or as more people join, which is the difference between a video call on a laptop and one on a screen sitting across the kitchen. Apple lists a four-microphone design — front, left, right and rear — for far-field Siri, so you can ask from the other side of the room, and beamforming helps the microphones pick up voices while reducing background noise on calls.',
      },
      {
        heading: 'Key features explained',
        title: 'Privacy treated as a hardware feature',
        body: 'Because more than one person uses the screen, Apple built the separation into the silicon: the A18 chip inside HomeView contains Secure Exclaves, compartments that process camera and microphone data away from the rest of the system. In Apple’s account, the operating system, the apps, the user and Apple itself cannot reach the audio and visual data used for face and voice recognition. Personal content is a second layer: Apple says messages and calendar entries surface only when the enrolled user is recognized by face and their paired iPhone or iPad is present and has been recently unlocked. Siri requests are handled either on the device or by Private Cloud Compute, which Apple says does not store the data or make it accessible to anyone.',
      },
    ],
    deepDive: [
      {
        heading: 'Apple HomeView dimensions and size',
        paragraphs: [
          'Apple publishes three dimensions for each model and does not label them as width, height or depth. The table below keeps Apple’s order rather than assign labels the specification page does not use, so check Apple’s own diagram if you need to know which measurement faces which way.',
          'On the tabletop model the second and third figures are ranges rather than single numbers, and its display sits on a stainless steel hinge that lets you tilt it. The wall-mounted model is a flat panel, and its 0.39 in (0.98 cm) figure is the panel’s thickness. Apple’s only footnote to these figures says size and weight vary by manufacturing process.',
        ],
        table: {
          head: ['Model', 'Apple’s 1st figure', '2nd figure', '3rd figure', 'Weight'],
          rows: [
            ['HomeView (tabletop)', '5.73 in (14.55 cm)', '5.38–6.82 in (13.67–17.32 cm)', '3.78–5.13 in (9.60–13.02 cm)', '2.1 lb (952 g)'],
            ['HomeView (Wall Mounted)', '5.73 in (14.55 cm)', '5.73 in (14.55 cm)', '0.39 in (0.98 cm)', '0.63 lb (286 g)'],
          ],
        },
      },
      {
        heading: 'What Siri AI needs from your iPhone, and what it does not',
        paragraphs: [
          'The single most useful thing to understand before ordering is that HomeView is two products in one: a stand-alone smart display, and a personal assistant that gets noticeably better when it can see your phone.',
        ],
        subsections: [
          {
            heading: 'What works with no phone in the room',
            paragraphs: [
              'Apple states that even users without an Apple Intelligence-enabled iPhone or iPad get Siri AI’s broad world knowledge, its natural conversation and its music discovery. That covers the questions a kitchen screen actually gets: timers, weather, conversions, recipes started from a Safari page, music, podcasts and the Home app. Guests and unrecognized users can also control smart home accessories, check the weather, set timers and play music on someone else’s HomeView without ever seeing that person’s information.',
              'Smart home control does not depend on Siri AI either. Apple lists the Home app as built in, with scenes, automations and accessory control available by touch or voice, and Apple Home, Matter and Thread arrive with the hardware rather than through an iPhone.',
            ],
          },
          {
            heading: 'What a paired iPhone or iPad unlocks',
            paragraphs: [
              'With an Apple Intelligence-enabled iPhone or iPad, Apple says Siri AI can act across apps and surface relevant information from messages, calendar and Apple Music playlists by drawing on that person’s personal context. Apple’s own examples are a party invitation, RSVPs buried in messages and the right soundtrack for the moment. Voice customization is also carried over from the paired device, so the expressiveness and pace of Siri can be tuned once and used in the kitchen.',
              'The catch is the pairing itself. Apple lists iOS 27.2 or later on iPhone, or iPadOS 27.2 or later on iPad, as a system requirement, and both the store page and the product page tie a full personalized experience to an Apple Account plus membership of the shared home in the Home app. In practice that means an Android-only household should treat HomeView as a capable smart display and home hub, not as the full personal assistant.',
            ],
          },
          {
            heading: 'How the six-user recognition works',
            paragraphs: [
              'Apple says HomeView recognizes up to six people by face and switches between them, and that each enrolled person gets their own Home Screen with their own apps and widgets. Enrolment happens through the Home app, and Apple’s store page adds the requirement that each member has an Apple Account and an iPhone or iPad running the latest software.',
              'The privacy design is what makes that useful rather than unsettling. Apple’s description is that content is shown only when the face matches and the paired device is present and recently unlocked, and that the face and voice recognition itself runs in the Secure Exclaves on the A18 chip so the audio and visual data never reaches the operating system.',
            ],
          },
        ],
      },
      {
        heading: 'Tabletop or wall mounted: what actually changes',
        paragraphs: [
          'The two models share a display, a chip, a camera and the same feature set, so the choice comes down to position, audio, colour and what is in the box. Everything in the table is Apple’s own published figure for that model.',
        ],
        table: {
          head: ['', 'Apple HomeView', 'Apple HomeView (Wall Mounted)'],
          rows: [
            ['Position', 'Sits on a kitchen counter, nightstand or side table', 'Attaches to a wall, in places like an entryway or hallway'],
            ['Speakers', 'Two full-range drivers in the display, plus a down-firing woofer and dual passive radiators in the base', 'Two custom full-range drivers with computational audio tuned for on-wall placement'],
            ['Colors', 'Silver, starlight, rose pink, space gray', 'Silver and space gray'],
            ['Weight', '2.1 pounds (952 grams)', '0.63 pound (286 grams)'],
            ['Power in the box', '1.5 m USB-C cable and a 30W power adapter included', 'None — mount, cable and an adapter of at least 20W sold separately'],
            ['Other box contents', 'Documentation', 'Documentation only'],
            ['Installation', 'None needed', 'A Schneider Home mount is required; ADT professional installation is available in most areas'],
            ['Announced US price', '$299', '$299, before the mount, cable and adapter'],
          ],
        },
      },
      {
        heading: 'The smart home side: Home app, Home Collection and cameras',
        paragraphs: [
          'HomeView is a hub as much as a screen. The Home app is built in and syncs with your other Apple devices, so the same accessories, scenes and automations are on the display as on an iPhone. Apple also states that thousands of Works with Apple Home accessories are compatible, and that HomeView works with Matter accessories from other brands.',
          'Two Apple features are worth knowing before you buy. The first is HomeKit Secure Video with a supported iCloud+ subscription: Apple says HomeView can recognise people, familiar faces, pets, packages and vehicles on compatible cameras with end-to-end encryption, and describe what happened in a clip so you do not have to watch it. The second is sound recognition — HomeView listens for smoke and carbon monoxide alarm sounds and alerts you on an iPhone, iPad or Apple Watch.',
          'Apple also announced the Apple Home Collection, a line of cameras, thermostats, temperature sensors and a door lock designed with LG Electronics and Schneider Electric. Apple puts the US prices between $39.95 for a temperature sensor and $399.95 for the LG Floodlight Cam, with availability starting in December 2026 and select accessories in early 2027. A HomeView bought now is a hub for the accessories you already own, with the new line arriving after it.',
        ],
        cards: [
          { title: 'Home Modular face', body: 'A concise grid of the accessories you use most, controlled by tap or voice.' },
          { title: 'Home Camera face', body: 'Apple says it can livestream up to nine camera feeds at once, which suits a hallway screen.' },
          { title: 'Home app notifications', body: 'Apple Intelligence groups related notifications, and video descriptions summarise footage without you watching it.' },
        ],
      },
      {
        heading: 'What Apple has not published, and why it is missing here',
        paragraphs: [
          'A spec sheet is only as useful as the gaps it admits to. These are the figures and details that were not on Apple’s HomeView pages when this page was written, so they are left out rather than filled in from reporting: memory and storage, a water or dust resistance rating, and any Ultra Wideband chip — the published wireless set is Wi-Fi 6E, Bluetooth 6.0 and Thread. Warranty terms are not quoted here either, because a warranty is a region-specific legal document rather than a product spec; check Apple’s own terms for your country.',
          'Memory is the one gap worth spelling out, because a figure circulates elsewhere: Apple’s specification page lists no RAM figure for either model, while Wikipedia and some pre-launch reports mention 8 GB. Apple has not confirmed that number, so this page does not state it.',
          'Two other limits are Apple’s own words rather than omissions. Siri AI is described as available in beta in HomeView software version 27.2, with usage limits possibly applying, and HomeView is not available for sale in the European Union because Siri AI is currently unavailable in iOS there. If either of those changes, it will change on Apple’s pages first.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy Apple HomeView, and who should skip it',
      should: [
        'Households already using the Home app: it puts the same accessories, scenes and automations on a screen anyone can walk up to.',
        'Anyone who wants Siri without picking up a phone — timers, weather, recipes, music and intercom, hands-free from across the room.',
        'Families where several people want their own calendar, messages and music, since Apple recognises up to six and keeps their content separate.',
        'Kitchen counters and nightstands: the 0.3-nit minimum is built for a bedside table, and the hinge tilts the screen to suit the surface.',
        'Homes that already run HomePod, HomePod mini or an Apple TV 4K, because AirPlay multiroom is part of the system.',
      ],
      skip: [
        'Anyone shopping from the EU — Apple states HomeView is not for sale there at launch.',
        'Buyers who want a finished assistant: Apple describes Siri AI as available in beta in HomeView software version 27.2, with possible usage limits.',
        'Android-only households expecting the personalised side, since personal context and the full experience are tied to a paired iPhone or iPad on iOS 27.2 or iPadOS 27.2.',
        'People expecting a media player with an app store: Apple lists built-in apps plus a group that runs from the paired iPhone, and its specification page lists no App Store.',
        'Anyone who wants a wall screen with nothing else to buy: the wall-mounted model needs a mount, a cable and an adapter of at least 20W, each sold separately.',
      ],
    },
    useCases: [
      {
        heading: 'Which HomeView are you buying?',
        cards: [
          { title: 'Kitchen counter', body: 'The tabletop model at 500 nits, with recipes started from Safari, hands-free timers and Siri for conversions while your hands are full.' },
          { title: 'Bedside table', body: 'The reason the 0.3-nit minimum exists: an alarm, weather and a sleep-friendly screen that does not light the room up.' },
          { title: 'Entryway or hallway', body: 'A wall-mounted HomeView with the Home Camera face for up to nine feeds, remembering the mount, cable and adapter cost on top of the display.' },
          { title: 'Household of six', body: 'Six recognized people, each with their own Home Screen, and guest access for anyone who is not enrolled.' },
          { title: 'Whole-home audio', body: 'Tabletop audio, Spatial Audio and AirPlay multiroom with HomePod, Apple TV 4K and compatible speakers.' },
        ],
      },
    ],
    pros: {
      heading: 'Apple HomeView pros and cons',
      pros: [
        '7-inch Liquid Retina display with True Tone that dims to 0.3 nits, Apple’s lowest minimum, for bedside use',
        'Siri AI runs on the display itself, with broad world knowledge even without a paired iPhone',
        'A real audio system in the tabletop base: two full-range drivers, a down-firing woofer and dual force-cancelling passive radiators',
        'Apple Home, Thread and Matter in one hub, with the Home Camera face streaming up to nine feeds',
        'Recognizes up to six people, each with a private Home Screen, with face recognition running in the A18 chip’s Secure Exclaves',
        'The tabletop version includes its USB-C cable and a 30W power adapter',
      ],
      cons: [
        'Not available for sale in the EU at launch, because Siri AI is not available in iOS there',
        'The wall-mounted model ships without a mount, a cable or a power adapter, and the adapter must be at least 20W',
        'Siri AI is in beta in HomeView software version 27.2, and Apple says usage limits may apply',
        'Personal context needs an Apple Intelligence-enabled iPhone or iPad nearby',
        'Apple publishes no memory, storage or water-resistance figures',
        'No App Store on the device: third-party audio and video apps run from the paired iPhone',
      ],
    },
    buyingTips: {
      heading: 'Before you order an Apple HomeView',
      paragraphs: [
        'Apple opened pre-orders on October 13, 2026 and lists availability starting Friday, November 13, 2026 in the first-wave countries: Australia, Canada, India, New Zealand, the UK and the US, with Singapore pre-orders from October 15 and South Africa buying through Apple Authorized Resellers. Ordering from outside those markets means buying a display whose assistant language support has not started there yet — and in the EU Apple is not selling it at all, because Siri AI is currently unavailable in iOS in the EU.',
        'Decide on the model before the mount. If the screen is going on a wall, budget for the mount, a USB-C cable and a power adapter of at least 20W on top of the display, and check which of the three Schneider Home mounts suits your wiring: the USB-C and AC Wired mounts can be ordered now, while Apple says PoE Wired arrives in early 2027. If it is going on furniture, the tabletop version needs nothing else — the cable and 30W adapter are in the box.',
        'Finally, set expectations for Siri AI. Apple describes it as available in beta in HomeView software version 27.2 with usage limits possibly applying, and the personalised half of it depends on an Apple Intelligence-enabled iPhone or iPad being paired and nearby. If your household is on that hardware, the display is the point: a shared, always-on screen for Siri, the Home app and FaceTime. If it is not, the smart home hub and the audio still work, but the personal assistant is not what you are buying yet.',
        'Before ordering, it is worth reading how HomeView compares with the Alexa and Google screens it will sit next to: our Apple HomeView vs Echo Show comparison sets the four devices side by side on the same manufacturer figures.',
      ],
    },
    faqs: [
      {
        question: 'How much does Apple HomeView cost?',
        answer:
          'Apple announced a US price of $299 for Apple HomeView and $299 for Apple HomeView (Wall Mounted) on October 13, 2026. Those are Apple’s announced US launch prices, before tax and shipping. The tabletop model includes a 1.5 m USB-C cable and a 30W power adapter in the box, and needs no mount.',
      },
      {
        question: 'How much does a wall-mounted setup cost?',
        answer:
          'A wall-mounted setup starts at $358.95: $299 for HomeView (Wall Mounted) plus $59.95 for the Schneider Home Power Mount USB-C Wall Connector. With Power Mount AC Wired it is $378.95, and the PoE Wired mount, due in early 2027, takes it to $428.95. Apple also lists the USB-C cable and a power adapter of at least 20W as sold separately, so those are not included in these totals. Mount prices are “from” prices, before tax and shipping.',
      },
      {
        question: 'When does Apple HomeView go on sale?',
        answer:
          'Apple opened pre-orders on October 13, 2026, and its buy page lists availability starting Friday, November 13, 2026 in the first-wave countries. Singapore pre-orders started on October 15, and South Africa buys through Apple Authorized Resellers.',
        link: {
          href: 'https://www.apple.com/shop/buy-home/apple-homeview',
          label: 'Check Apple’s HomeView buy page',
        },
      },
      {
        question: 'Does Apple HomeView work without an iPhone?',
        answer:
          'Yes, for most everyday use. Apple states that even without an Apple Intelligence-enabled iPhone or iPad, Siri AI’s broad world knowledge, natural conversation and music discovery work, and the Home app controls accessories. Personal context — your messages, calendar and playlists — is what a paired Apple Intelligence-enabled device adds. Apple lists iOS 27.2 or later and iPadOS 27.2 or later as system requirements.',
      },
      {
        question: 'How many people can use one Apple HomeView?',
        answer:
          'Apple says HomeView recognizes up to six people and gives each of them their own Home Screen with their own apps and widgets. Apple’s store page adds that each enrolled person needs an Apple Account and an iPhone or iPad running the latest software, and enrolment happens through the Home app. Guests and unrecognized users can still control accessories, set timers and play music.',
      },
      {
        question: 'What is in the box with Apple HomeView (Wall Mounted)?',
        answer:
          'Apple lists the wall-mounted model with documentation only. The compatible wall mount, the USB-C cable and a power adapter of at least 20W are each sold separately, and the mount must be a Schneider Home Power Mount.',
      },
      {
        question: 'Does Apple HomeView have an App Store?',
        answer:
          'Apple’s specification page lists built-in apps such as FaceTime, Home, Messages, Music, Podcasts, Safari, Timers and Weather, plus a smaller group available from iPhone — Audiobooks, Classical Music, News and TV. It states that compatible third-party audio and video apps are supported from the paired iPhone, and lists no App Store on the device.',
      },
      {
        question: 'How many camera feeds can Apple HomeView show?',
        answer:
          'Apple says the Home Camera face can livestream up to nine video feeds at once. With a supported iCloud+ subscription, compatible cameras can also use end-to-end encrypted recognition of people, familiar faces, pets, packages and vehicles, and Apple’s video descriptions summarise what happened in a clip.',
      },
      {
        question: 'Is Apple HomeView waterproof?',
        answer:
          'Apple publishes no water or dust resistance rating for HomeView, so treat it as an indoor device to keep away from sinks, baths and spills. The technical-specifications page lists no IP rating for either model.',
      },
      {
        question: 'How much storage does Apple HomeView have?',
        answer:
          'Apple does not publish a memory or storage figure for either model, so this page does not state one. What Apple does publish is the chip — the A18 — along with the display, audio and wireless specifications.',
      },
      {
        question: 'Why is Apple HomeView not available in the EU?',
        answer:
          'Apple states that Apple HomeView is not available for sale in the European Union because Siri AI is currently unavailable in iOS in the EU, and that it is working with the EU on a path forward. Siri AI on HomeView starts in English in the US, Australia, Canada, India, New Zealand, Singapore, South Africa and the UK, with Canadian French promised later by software update.',
      },
      {
        question: 'What are the Apple HomeView dimensions?',
        answer:
          'Apple lists three dimensions per model without labelling them. The tabletop model is 5.73 in (14.55 cm), then 5.38–6.82 in (13.67–17.32 cm), then 3.78–5.13 in (9.60–13.02 cm); the wall-mounted model is 5.73 in (14.55 cm), 5.73 in (14.55 cm) and 0.39 in (0.98 cm). The screen measures 6.98 inches diagonally.',
      },
      {
        question: 'How thick is the wall-mounted Apple HomeView?',
        answer:
          'Apple lists the wall-mounted model as 5.73 in (14.55 cm), 5.73 in (14.55 cm) and 0.39 in (0.98 cm). Apple does not label the three dimensions, but the 0.39 in (0.98 cm) figure is the panel’s thickness.',
      },
      {
        question: 'How much does Apple HomeView weigh?',
        answer:
          'The tabletop model weighs 2.1 pounds (952 grams) and the wall-mounted model weighs 0.63 pound (286 grams), according to Apple’s technical-specifications page. Apple adds that size and weight vary by manufacturing process.',
      },
      {
        question: 'What chip does Apple HomeView have?',
        answer:
          'The A18 chip. Apple says it contains Secure Exclaves that process the camera and microphone feeds in a compartment that the software, the apps, the user and Apple cannot access, which is how face and voice recognition work without exposing that audio and video data.',
      },
      {
        question: 'How much RAM does Apple HomeView have?',
        answer:
          'Apple does not say. Its technical-specifications page lists no memory or storage figure for either model. Wikipedia and some pre-launch reports mention 8 GB, but Apple has not confirmed that, so treat it as unconfirmed rather than a specification.',
      },
    ],
    links: [
      {
        label: 'Smart Home',
        href: '/shop/smart-home',
        description: 'The smart speakers and connected-home devices the store carries.',
      },
      {
        label: 'More Apple spec sheets',
        href: '/quick-look',
        description: 'The rest of the Quick Look section, including the Apple phone and tablet sheets.',
      },
      {
        label: 'GadgetErea blog',
        href: '/blog',
        description: 'Reviews, buying guides and explainers on the gadgets in the shop.',
      },
    ],
  },

  'asus-vivobook-15-x1504va': {
    productName: 'Vivobook 15 (X1504VA)',
    heading: 'ASUS Vivobook 15 (X1504VA) specs, features and buying guide',
    lead: 'The ASUS Vivobook 15 X1504VA is an everyday 15.6-inch laptop: a full-HD anti-glare screen, a 13th Gen Intel Core U-series processor, 16 GB of DDR4 memory and a 512 GB or 1 TB SSD in a 1.70 kg chassis. It is built for documents, browsing, video calls and coursework rather than gaming or colour-accurate work.',
    overview: [
      'The screen measures 15.6 inches diagonally at 1920 x 1080, with an anti-glare finish, 250 nits of brightness, a 60 Hz refresh rate and 45% NTSC colour coverage. ASUS quotes an 84% screen-to-body ratio, so the bezels are slim for an everyday laptop, and the chassis is 1.79 cm thick and 1.70 kg.',
      'Inside, ASUS lists three 13th Gen Intel Core U-series processors for this model: the Core i7-1355U, the Core i5-1334U and the Core i3-1315U. Memory is 16 GB of DDR4 in a single SO-DIMM slot with a 16 GB ceiling, and storage is a 512 GB or 1 TB M.2 NVMe SSD on PCIe 3.0. Graphics are Intel UHD, with Iris Xe only on the Core i5 and i7 builds that run dual-channel memory, which ASUS states on its own specification page.',
      'Two details decide whether a particular listing suits you. ASUS sells several X1504VA configurations, so the processor, SSD size, keyboard backlight and even whether a power adapter is included vary by model and by region \u2014 ASUS says adapter inclusion depends on country, region and model. And the USB-C port on this build is data only: ASUS lists no DisplayPort output and no charging over USB-C.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Vivobook 15 (X1504VA)',
      paragraphs: [
        'Read the model string, not just the product name. X1504VA covers Core i3, i5 and i7 builds with different SSDs, and the specification table above reflects the range ASUS publishes rather than one fixed configuration. Match the processor and SSD in the listing against what you actually need, because the price difference between those builds is real and the badge on the lid is identical.',
        'Then decide on memory. There is one DDR4 SO-DIMM slot and a 16 GB maximum, so a 16 GB machine is already at the ceiling and cannot be taken further; if a listing shows 8 GB, adding a second module later replaces the existing one rather than adding to it. Check the box contents for the adapter too, since ASUS states that whether one ships depends on the country, region and model.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '15.6-inch FHD, 1920 x 1080, 60 Hz, 250 nits, anti-glare' },
      { term: 'Processors', detail: 'Core i7-1355U, Core i5-1334U or Core i3-1315U' },
      { term: 'Memory', detail: '16 GB DDR4, one SO-DIMM slot, 16 GB maximum' },
      { term: 'Storage', detail: '512 GB or 1 TB M.2 NVMe PCIe 3.0 SSD' },
      { term: 'Wireless', detail: 'Wi-Fi 6 (802.11ax) 1x1 and Bluetooth 5.2' },
      { term: 'Ports', detail: 'USB-C data only, two USB-A 5 Gbps, one USB-A 2.0, HDMI 1.4' },
      { term: 'Battery', detail: '42 Wh, 3-cell, with a 45 W adapter' },
      { term: 'Size and weight', detail: '35.97 x 23.25 x 1.79 cm, 1.70 kg (3.75 lb)' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 15.6-inch anti-glare screen',
        body: 'The panel is full HD at 1920 x 1080 on a 16:9 15.6-inch diagonal, with 250 nits of brightness, 45% NTSC colour coverage and an anti-glare coating. It is a matte, non-touch display: fine for documents and streaming, and the matte finish is what keeps reflections down in a bright room. It is not a colour-work panel, and ASUS does not claim it is.',
      },
      {
        heading: 'Key features explained',
        title: 'U-series processors, and what that means for speed',
        body: 'All three chips ASUS lists are U-series parts, which is Intel\u2019s lower-power laptop line rather than the H-series used in heavier machines. They are built for battery life and quiet fans, and they handle documents, browser tabs and video calls comfortably. What they are not is a gaming or video-editing engine \u2014 there is no discrete graphics option on this sheet.',
      },
      {
        heading: 'Key features explained',
        title: 'One memory slot with a hard ceiling',
        body: 'Memory is 16 GB of DDR4 with a 16 GB maximum, in a single SO-DIMM slot. That is enough for the way most people use a laptop this size, but it means the machine is not upgradable beyond what it ships with. Buyers who expect to add memory in two years should know that on this model there is nowhere to add it.',
      },
      {
        heading: 'Key features explained',
        title: 'Iris Xe only when memory runs in dual channel',
        body: 'ASUS states that Iris Xe graphics appear only on Core i5, i7 or i9 models configured with dual-channel memory; otherwise the laptop uses Intel UHD Graphics. That is worth checking on the exact build you are considering, because the integrated graphics badge affects light photo work and video playback more than everyday browsing.',
      },
    ],
    deepDive: [
      {
        heading: 'What 250 nits and 45% NTSC mean in practice',
        paragraphs: [
          '250 nits is an indoor figure. It is comfortable in an office, a classroom or a kitchen table, and it holds up in a car or on a train. Outdoors in direct sun it will look washed out, which is true of most laptops at this level and is the honest reason to think twice if you plan to work on a patio.',
          '45% NTSC is the colour figure ASUS publishes, and it is the one that matters if you edit photos or grade video. A panel at this coverage shows a narrower range of colour than a wide-gamut display, so work that depends on accurate colour should be done on an external monitor. For documents, spreadsheets and streaming, the number is irrelevant.',
        ],
      },
      {
        heading: 'The ports, and what the USB-C port cannot do',
        paragraphs: [
          'There are three USB-A ports: two at USB 3.2 Gen 1 speed, which is 5 Gbps, and one at USB 2.0. Alongside them sit a single USB-C port at 5 Gbps, an HDMI 1.4 output, a 3.5 mm combo jack and a barrel connector for the power adapter.',
          'The USB-C port is data only on this model. ASUS lists no DisplayPort alt mode and no USB Power Delivery, so it will not drive a monitor and it will not charge the laptop. A monitor goes on the HDMI 1.4 port, which tops out below the HDMI 2.0 and 2.1 standards used for high-refresh 4K, and charging goes through the supplied barrel adapter.',
        ],
      },
      {
        heading: 'Battery, adapter and the 42 Wh ceiling',
        paragraphs: [
          'The battery is a 42 Wh three-cell lithium-ion pack, charged by a 45 W adapter at 19 V and 2.37 A with a 100-240 V input. 42 Wh is a modest capacity for a 15.6-inch machine, and ASUS does not publish a runtime figure for this model on the specification page, so there is no claim here to compare against.',
          'What that means for a buyer is simple: plan on keeping the adapter nearby for a full working day, and treat the laptop as a plug-in-first machine that can move between rooms unplugged. The adapter itself is small enough to travel with, when one is included \u2014 ASUS states that inclusion varies by country, region and model, so check the box contents on the listing.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Vivobook 15 (X1504VA), and who should skip it',
      should: [
        'You want a 15.6-inch screen and a full keyboard for documents, browsing and coursework.',
        'You want a matte display that stays readable in a bright room.',
        'You want a 1.70 kg laptop with HDMI, three USB-A ports and a card-free setup.',
        'You are buying for a household or a student and want 16 GB of memory from day one.',
      ],
      skip: [
        'You edit photos or video for a living: 45% NTSC and 250 nits are not a colour-work panel.',
        'You need USB-C charging or a USB-C monitor output.',
        'You want to add memory later: one slot, 16 GB maximum.',
        'You want to play demanding games: there is no discrete graphics option.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Vivobook 15 (X1504VA) fits',
        cards: [
          {
            title: 'Study and coursework',
            body: 'A 15.6-inch full-HD screen with a matte finish, a full-size keyboard with 1.4 mm travel and a precision touchpad, in a 1.70 kg body.',
          },
          {
            title: 'Home office and video calls',
            body: 'A 720p camera with a privacy shutter, a built-in microphone array, SonicMaster speakers and HDMI 1.4 for a second screen.',
          },
          {
            title: 'Everyday family laptop',
            body: '16 GB of DDR4 and a 512 GB or 1 TB NVMe SSD, with three USB-A ports for a mouse, a printer and a drive at the same time.',
          },
        ],
      },
    ],
    pros: {
      heading: 'ASUS Vivobook 15 (X1504VA) pros and cons',
      pros: [
        '15.6-inch full-HD anti-glare display with an 84% screen-to-body ratio',
        '13th Gen Intel Core U-series processors up to the Core i7-1355U',
        '16 GB of DDR4 memory and a 512 GB or 1 TB NVMe SSD',
        'Wi-Fi 6 and Bluetooth 5.2',
        'Two USB-A 5 Gbps ports, one USB-A 2.0, HDMI 1.4 and a combo jack',
        'A privacy shutter on the 720p camera',
      ],
      cons: [
        'The USB-C port is data only \u2014 no monitor output and no charging',
        'One memory slot with a 16 GB maximum',
        '250 nits and 45% NTSC suit documents, not colour work',
        '42 Wh is a small battery for a 15.6-inch laptop',
        'ASUS does not list a backlit keyboard for this column of the X1504 table',
      ],
    },
    buyingTips: {
      heading: 'Buying the Vivobook 15 (X1504VA) in the US',
      paragraphs: [
        'Start from the model string and the listed processor, then work outwards. The same X1504VA name covers a Core i3, a Core i5 and a Core i7, with either 512 GB or 1 TB of storage, so two listings that look identical can differ by hundreds of dollars of hardware. If the listing does not name the processor, ask before ordering.',
        'Then check the small things that are easy to miss: whether the build has a backlit keyboard, whether a power adapter is in the box, and which colour the chassis is. None of those change how the laptop performs, and all of them change whether it feels right on day one.',
      ],
    },
    faqs: [
      {
        question: 'What processor does the ASUS Vivobook 15 X1504VA use?',
        answer:
          'ASUS lists three 13th Gen Intel Core U-series chips for this model: the Core i7-1355U, the Core i5-1334U and the Core i3-1315U. Which one you get depends on the configuration, so check the exact build in the listing.',
      },
      {
        question: 'Can you upgrade the memory in the Vivobook 15 X1504VA?',
        answer:
          'There is one DDR4 SO-DIMM slot and ASUS lists a 16 GB maximum. A machine that ships with 16 GB is already at the ceiling, so replacing the module is the only route and it buys no extra capacity.',
      },
      {
        question: 'Does the USB-C port on the Vivobook 15 X1504VA support charging or a monitor?',
        answer:
          'No. ASUS lists the USB-C port as USB 3.2 Gen 1 at 5 Gbps for data only, with no DisplayPort output and no power delivery. Video goes out over HDMI 1.4 and the laptop charges from its barrel adapter.',
      },
      {
        question: 'Is the Vivobook 15 X1504VA display a touchscreen?',
        answer:
          'The panel ASUS specifies for this model is a 15.6-inch full-HD LED-backlit anti-glare display and it is non-touch.',
      },
      {
        question: 'Does the Vivobook 15 X1504VA have a backlit keyboard?',
        answer:
          'ASUS lists a chiclet keyboard with 1.4 mm key travel and does not list a backlight for the X1504VA column of its specification table, although other X1504 models do offer one. Confirm it on the exact listing if a backlight matters to you.',
      },
      {
        question: 'How big is the battery, and is a charger included?',
        answer:
          'The battery is a 42 Wh three-cell pack and the adapter ASUS lists is 45 W with a 100-240 V input. ASUS states that whether a power adapter is included varies by country, region and model, so check the box contents before ordering.',
      },
      {
        question: 'What storage options does the Vivobook 15 X1504VA offer?',
        answer:
          'A 512 GB or 1 TB M.2 NVMe SSD on PCIe 3.0, with one M.2 2280 slot on PCIe 4.0 x4 for expansion. ASUS lists the slot, not a second drive in the box.',
      },
      {
        question: 'Does the Vivobook 15 X1504VA have Wi-Fi 6?',
        answer:
          'Yes. ASUS lists Wi-Fi 6 at 802.11ax in a 1x1 configuration with dual-band support, alongside Bluetooth 5.2.',
      },
    ],
    links: [
      {
        label: 'Laptops & PCs',
        href: '/shop/laptops',
        description: 'The laptops and desktops the store carries.',
      },
      {
        label: 'Lenovo IdeaCentre AIO 27 spec sheet',
        href: '/quick-look/lenovo-ideacentre-aio-27',
        description: 'The 27-inch all-in-one, if a desktop suits you better than a laptop.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'lenovo-ideacentre-aio-27': {
    productName: 'IdeaCentre AIO 27',
    heading: 'Lenovo IdeaCentre AIO 27 specs, features and buying guide',
    lead: 'The Lenovo IdeaCentre AIO 27IRH9 is a 27-inch all-in-one desktop: a full-HD IPS screen at 100 Hz, a 13th Gen Intel Core processor, DDR5 memory in two upgradeable slots and a 5 MP camera with a privacy shutter. One power cable and a keyboard is the whole setup, which is the point of an all-in-one.',
    overview: [
      'The display is 27 inches at 1920 x 1080 on an IPS panel with an anti-glare finish, 300 nits of brightness, a 100 Hz refresh rate and 99% sRGB coverage. Lenovo also sells QHD versions of the same family at 2560 x 1440 and 350 nits, and touch versions with 10-point multi-touch, so the panel is one thing to confirm against the exact model.',
      'Inside, Lenovo lists processors from the Core i3-1315U up to the Core i9-13900H, DDR5-5200 memory across two SO-DIMM slots for up to 32 GB, and a single M.2 2280 SSD on PCIe 4.0 x4 up to 1 TB. Graphics are integrated Intel UHD or Iris Xe, and there is no discrete GPU option in the specifications Lenovo publishes.',
      'Around the back and sides sit one USB-A port at 10 Gbps, two at USB 2.0, a USB-C port at 10 Gbps, HDMI in, HDMI out, gigabit Ethernet and a headphone jack. The USB-C port is data transfer only, and the stand tilts from -5 to +15 degrees with no height adjustment.',
    ],
    priceSection: {
      heading: 'What to check before you buy the IdeaCentre AIO 27',
      paragraphs: [
        'Lenovo sells 27-inch IdeaCentre all-in-ones in more than one family, and the specification above is the Intel 27IRH9 \u2014 the one whose full data sheet Lenovo publishes. Before ordering, match the model number in the listing against 27IRH9. If the listing names a different family, the processor list, panel figures and port layout here may not apply.',
        'Within the family, three choices matter most: full HD or QHD, touch or non-touch, and whether a keyboard and mouse are included. Lenovo lists keyboard and mouse as configuration options and some models ship without either, so a desktop that looks cheaper may simply have no input devices in the box.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '27-inch FHD IPS, 300 nits, 100 Hz, 99% sRGB, anti-glare' },
      { term: 'Processors', detail: 'Core i3-1315U, i5-13420H, i7-13620H or i9-13900H' },
      { term: 'Memory', detail: 'Up to 32 GB DDR5-5200, two SO-DIMM slots' },
      { term: 'Storage', detail: 'One M.2 2280 SSD on PCIe 4.0 x4, up to 1 TB' },
      { term: 'Camera', detail: '5 MP, or 5 MP IR, with a shutter latch' },
      { term: 'Audio', detail: 'Stereo speakers at 3 W each, Audio by HARMAN' },
      { term: 'Ports', detail: 'USB-C 10 Gbps data only, 3 USB-A, HDMI in and out, Ethernet' },
      { term: 'Weight', detail: 'Around 7.1 kg for FHD models, 7.51 kg for QHD' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 100 Hz panel on a desktop',
        body: 'Most all-in-ones settle for 60 Hz. Lenovo lists 100 Hz here, which makes scrolling and window movement look smoother rather than changing what the screen can display. It does not make this a gaming machine: the graphics are integrated, and the panel is 300 nits at 99% sRGB, which is an office and photo-hobby panel rather than a reference display.',
      },
      {
        heading: 'Key features explained',
        title: 'Two SO-DIMM slots and DDR5',
        body: 'Memory is DDR5-5200 across two SO-DIMM slots, up to 32 GB. That is unusual for an all-in-one at this size, where memory is often soldered. It means a 16 GB machine can be taken further later with a pair of modules, and it also means the memory runs in dual channel when both slots are populated.',
      },
      {
        heading: 'Key features explained',
        title: 'HDMI in as well as HDMI out',
        body: 'The HDMI input is the port that separates this from a monitor with a PC bolted on. It lets a games console, a streaming stick or a work laptop use the 27-inch panel, and Lenovo lists HDMI 1.4 for that input. The HDMI output is 2.1 TMDS, so the desktop can drive an external screen as well.',
      },
      {
        heading: 'Key features explained',
        title: 'A 5 MP camera with a shutter latch',
        body: 'The webcam is 5 MP, with a 5 MP IR option on models that support Windows Hello face sign-in, and both carry a shutter latch. A 5 MP sensor is a step above the 1080p cameras most desktops still ship, which matters if you spend the day on video calls. The dual-microphone array is separate from the speakers.',
      },
    ],
    deepDive: [
      {
        heading: '27 inches at 1920 x 1080, and what that density means',
        paragraphs: [
          'A 27-inch 1920 x 1080 panel works out to roughly 82 pixels per inch. Text is legible and video looks fine, but close-up work shows the pixel structure more than a smaller laptop screen would, and split-screen use at this size is tighter than the diagonal suggests. Lenovo publishes that number honestly, and it is the reason a QHD version of the same family exists.',
          'The QHD option is 2560 x 1440 at 350 nits on the same 27-inch diagonal. That is the version to choose if you read a lot of text, work with two windows side by side, or edit photos. The trade is a slightly heavier machine \u2014 7.51 kg against 7.1 kg \u2014 and a higher price for the same processor options.',
        ],
      },
      {
        heading: 'The ports, and the one that is data-only',
        paragraphs: [
          'Rear ports are one USB-A at 10 Gbps, two USB-A at USB 2.0, HDMI in, HDMI out, gigabit Ethernet and the power input. The USB-C port sits on the left at 10 Gbps and is data transfer only, so it cannot drive a display and cannot charge anything.',
          'That is worth saying plainly because USB-C is often assumed to mean video out. On this desktop, an external monitor goes on the HDMI 2.1 TMDS output, and the Ethernet port means a wired connection is available without a dongle. Lenovo lists a 90 W or 135 W autosensing adapter depending on the configuration.',
        ],
      },
      {
        heading: 'Tilt only, and where the desk should sit',
        paragraphs: [
          'The stand tilts from -5 to +15 degrees. There is no height adjustment and no swivel, which is the main ergonomic limit of this design: the bottom of the screen sits at a fixed height, so the desk and chair have to do the work that a height-adjustable stand would otherwise do.',
          'The footprint is roughly 612 x 192 mm for the FHD model, and the whole thing weighs about 7.1 kg. Measure the desk depth before ordering, because a 27-inch all-in-one with a stand this deep takes more room than a monitor on an arm, and the panel sits closer to the wall than a tower-plus-monitor setup would.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the IdeaCentre AIO 27, and who should skip it',
      should: [
        'You want one cable and a clean desk rather than a tower, a monitor and a tangle of leads.',
        'You want a 27-inch screen that a console or a work laptop can also use, through HDMI in.',
        'You want memory you can upgrade later: two DDR5 SO-DIMM slots up to 32 GB.',
        'You take a lot of video calls and want a 5 MP camera with a privacy shutter.',
      ],
      skip: [
        'You need detailed text at 27 inches: a 1920 x 1080 panel at this size is about 82 ppi.',
        'You need a height-adjustable or swivelling stand \u2014 this one only tilts.',
        'You want USB-C video output or USB-C charging: that port is data only.',
        'You need a discrete GPU for gaming or 3D work: Lenovo lists integrated graphics only.',
      ],
    },
    useCases: [
      {
        heading: 'Where the IdeaCentre AIO 27 fits',
        cards: [
          {
            title: 'Home office',
            body: 'A 27-inch 100 Hz display, a 5 MP camera with a shutter latch, dual microphones and HARMAN-tuned stereo speakers, with gigabit Ethernet for a wired connection.',
          },
          {
            title: 'Family computer',
            body: 'HDMI in for a console or a streaming stick, plus a 27-inch screen that does not need a tower underneath it.',
          },
          {
            title: 'Study and light creative work',
            body: 'DDR5 memory up to 32 GB, a PCIe 4.0 SSD up to 1 TB and 99% sRGB coverage on the FHD panel.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Lenovo IdeaCentre AIO 27 pros and cons',
      pros: [
        '27-inch FHD IPS display at 100 Hz with 99% sRGB coverage',
        '13th Gen Intel Core processors up to the Core i9-13900H',
        'Two DDR5 SO-DIMM slots, up to 32 GB \u2014 memory is not soldered',
        'HDMI in as well as HDMI out',
        '5 MP camera with a privacy shutter and dual microphones',
        'Wi-Fi 6, Bluetooth 5.2 and gigabit Ethernet',
      ],
      cons: [
        '1920 x 1080 works out to roughly 82 ppi at 27 inches',
        'The stand tilts but does not adjust for height or swivel',
        'The USB-C port is data only',
        'Integrated graphics only \u2014 no discrete GPU option',
        'Keyboard and mouse are configuration options on some models',
      ],
    },
    buyingTips: {
      heading: 'Buying the IdeaCentre AIO 27 in the US',
      paragraphs: [
        'Confirm the model number first, then the panel. Lenovo builds 27-inch IdeaCentre all-in-ones in more than one family, and this sheet documents the Intel 27IRH9. Within that family, decide between full HD and QHD before anything else: it is the choice you cannot change later, and at 27 inches it is the one you will notice every day.',
        'Then check what is in the box. Lenovo lists keyboard and mouse as configuration options, so a desktop sold without them needs a set added to the total. If you want Windows Hello face sign-in, look for the 5 MP IR camera rather than the standard 5 MP module, since they are different configurations of the same chassis.',
      ],
    },
    faqs: [
      {
        question: 'What processors does the IdeaCentre AIO 27 use?',
        answer:
          'Lenovo lists 13th Gen Intel Core chips from the Core i3-1315U through the Core i5-13420H and Core i7-13620H to the Core i9-13900H on the 27IRH9. The exact chip depends on the configuration.',
      },
      {
        question: 'Can you upgrade the memory and storage on the IdeaCentre AIO 27?',
        answer:
          'Yes for memory: there are two DDR5 SO-DIMM slots supporting up to 32 GB at DDR5-5200, so it is not soldered. Storage is a single M.2 2280 slot on PCIe 4.0 x4, up to 1 TB, so a larger drive replaces the original rather than adding to it.',
      },
      {
        question: 'Can the USB-C port on the IdeaCentre AIO 27 drive a monitor?',
        answer:
          'No. Lenovo lists the USB-C port at 10 Gbps for data transfer only. An external display goes on the HDMI 2.1 TMDS output, and the desktop also has an HDMI 1.4 input.',
      },
      {
        question: 'Does the IdeaCentre AIO 27 have a touchscreen?',
        answer:
          'On some models. Lenovo lists 10-point multi-touch as available on touch configurations of the 27IRH9, with non-touch panels on the others, so check the listing.',
      },
      {
        question: 'Is a keyboard and mouse included with the IdeaCentre AIO 27?',
        answer:
          'Lenovo lists wired or wireless keyboard and mouse sets on some models and configurations without them on others. It is not safe to assume either way, so confirm the box contents before ordering.',
      },
      {
        question: 'Can I use the IdeaCentre AIO 27 as a monitor for a console?',
        answer:
          'Yes. The HDMI 1.4 input lets another device use the 27-inch panel, so a console, a streaming stick or a laptop can drive the screen without going through Windows.',
      },
      {
        question: 'How heavy is the IdeaCentre AIO 27?',
        answer:
          'Around 7.1 kg for the full-HD models and around 7.51 kg for the QHD models, according to Lenovo. The stand tilts from -5 to +15 degrees and does not adjust for height.',
      },
      {
        question: 'Does the IdeaCentre AIO 27 have a privacy shutter on the camera?',
        answer:
          'Yes. Lenovo lists a camera shutter latch on both the 5 MP and the 5 MP IR camera options, so the lens can be covered when it is not in use.',
      },
    ],
    links: [
      {
        label: 'Laptops & PCs',
        href: '/shop/laptops',
        description: 'The laptops and desktops the store carries.',
      },
      {
        label: 'ASUS Vivobook 15 spec sheet',
        href: '/quick-look/asus-vivobook-15-x1504va',
        description: 'The 15.6-inch laptop, if you need something that travels.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'xiaomi-redmi-watch-5': {
    productName: 'Redmi Watch 5',
    heading: 'Xiaomi Redmi Watch 5 specs, features and buying guide',
    lead: 'The Redmi Watch 5 is Xiaomi\u2019s mid-range smartwatch: a 2.07-inch square AMOLED screen rated at 1500 nits, a 550 mAh battery Xiaomi says lasts 24 days in typical use, 5ATM water resistance and built-in five-system GNSS. It suits people who want a large, bright screen and long battery life without flagship money.',
    overview: [
      'The display is the headline. It is a 2.07-inch square AMOLED at 432 x 514 pixels, which works out to 324 ppi, with a 60 Hz refresh rate, an 82% screen-to-body ratio and 1500 nits of peak brightness in high-brightness mode. Xiaomi describes the bezel as a 2 mm quadrilateral and the glass as 2.5D curved.',
      'The case is 47.5 x 41.1 x 11.3 mm with an aluminium alloy middle frame and a stainless-steel rotating crown, and it weighs about 33.5 g without the strap. The in-box strap is TPU in 135-205 mm, in Obsidian Black, Silver Gray or Lavender Purple, and it uses a quick-release fitting so other straps can be swapped on.',
      'Inside, Xiaomi lists a heart rate sensor with a blood oxygen sensor, an accelerometer, a gyroscope, an ambient light sensor and an electronic compass, plus five satellite systems, Bluetooth 5.3, a speaker, two microphones and 164 MB of local storage. The watch runs Xiaomi HyperOS and pairs with phones on Android 8.0 and above or iOS 12.0 and above.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Redmi Watch 5',
      paragraphs: [
        'Check the phone first. HyperOS on this watch supports Android 8.0 and above and iOS 12.0 and above, and Xiaomi states that the watch has to stay connected to the phone over Bluetooth for calls and notifications. If your phone is older than either line, the watch is the wrong purchase regardless of the hardware.',
        'Then decide the strap colour, because it is the one cosmetic choice you make at checkout. All three in-box straps are TPU in the same 135-205 mm length, so the difference is appearance rather than fit, and the quick-release fitting means a swap later is easy. If you want a leather strap, Xiaomi sells those separately \u2014 the specification page lists a cream white leather strap as an accessory, not as an option in the box.',
      ],
    },
    keyFacts: [
      { term: 'Display', detail: '2.07-inch square AMOLED, 432 x 514, 324 ppi, 60 Hz, 1500 nits' },
      { term: 'Battery', detail: '550 mAh, 24 days of typical use per Xiaomi' },
      { term: 'Water resistance', detail: '5ATM, rated for 18 water sports' },
      { term: 'Positioning', detail: 'GPS, Galileo, GLONASS, BeiDou and QZSS' },
      { term: 'Calling', detail: 'Bluetooth 5.3, speaker and two microphones' },
      { term: 'Sensors', detail: 'Heart rate with blood oxygen, accelerometer, gyroscope, compass' },
      { term: 'Size and weight', detail: '47.5 x 41.1 x 11.3 mm, about 33.5 g without the strap' },
      { term: 'Storage', detail: '164 MB available for local use' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 2.07-inch AMOLED screen at 1500 nits',
        body: 'This is the part of the watch you notice first. 2.07 inches on a square case is large for a watch, the AMOLED panel gives proper blacks, and 1500 nits of peak brightness is Xiaomi\u2019s answer to outdoor visibility. Xiaomi also lists a 60 Hz refresh rate, which makes scrolling through notifications and widgets feel less stepped than the 30 Hz panels common at lower price points.',
      },
      {
        heading: 'Key features explained',
        title: '24 days, and what typical use means',
        body: 'Xiaomi rates the 550 mAh battery at 24 days in typical usage mode, a figure it says comes from its own lab and represents a 20% improvement over the Redmi Watch 4. Typical use is a defined test condition rather than a guarantee: heavy GPS tracking, always-on display or frequent calling will use more, and Xiaomi does not publish a separate heavy-use figure for this model on its specification page.',
      },
      {
        heading: 'Key features explained',
        title: 'Five-system GNSS without a phone',
        body: 'The watch has built-in GNSS covering GPS, Galileo, GLONASS, BeiDou and QZSS, so an outdoor run or ride is tracked by the watch itself rather than by the phone in your pocket. That matters for pacing and distance accuracy on routes with tree cover or tall buildings, where a phone-based track often drifts.',
      },
      {
        heading: 'Key features explained',
        title: 'Bluetooth calling with two microphones',
        body: 'Calls run over Bluetooth 5.3 through the paired phone, using the built-in speaker and two microphones. Xiaomi states that the watch has to stay connected to the phone and that voice calls from third-party apps are not supported, so this is a way to take a call without reaching for your phone \u2014 not a standalone phone.',
      },
    ],
    deepDive: [
      {
        heading: '5ATM: what the rating actually covers',
        paragraphs: [
          '5ATM is a water-resistance rating of five atmospheres, and Xiaomi pairs it with a claim that the watch suits 18 water sports. That is a real rating for swimming pools and shallow open water, and it is more than most budget watches offer.',
          'It is not a depth rating for diving, and it is not a licence to press buttons underwater. Xiaomi describes the product as not designed for medical purposes, and the same caution applies to water: rinse the watch in fresh water after salt water or chlorine, and avoid hot showers and saunas, where steam is harder on seals than immersion. If you want a watch for diving, this is not that watch.',
        ],
      },
      {
        heading: 'HyperOS, the Mi Fitness app and 164 MB of storage',
        paragraphs: [
          'The watch runs Xiaomi HyperOS and pairs with the Mi Fitness app, which is where health data, watch faces and settings live. Xiaomi also states that the data can be shared with platforms including Suunto, which is worth knowing if you already keep a training log somewhere.',
          'Local storage is 164 MB. That sounds small next to a phone, and it is: the storage holds watch faces, the recorder\u2019s audio and small app assets rather than music libraries. Xiaomi notes that the operating system and pre-installed software take part of the flash memory, so the usable figure is lower than the headline number.',
        ],
      },
      {
        heading: 'Health tracking: what Xiaomi publishes and what it does not',
        paragraphs: [
          'Xiaomi lists all-day heart rate monitoring, all-day blood oxygen saturation, sleep tracking and stress monitoring, and it says the watch uses an upgraded analogue front-end chip with a new algorithm for a claimed 5.2% improvement in heart rate accuracy and 10% in sleep recognition compared with the Redmi Watch 4. Those are the manufacturer\u2019s own lab figures, not independent measurements.',
          'What Xiaomi does not publish is an accuracy claim against a clinical reference, and the watch is explicitly not a medical device. Read the numbers as trends over weeks \u2014 resting heart rate drifting down as fitness improves, sleep duration across a month \u2014 rather than as measurements to act on medically.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Redmi Watch 5, and who should skip it',
      should: [
        'You want a large, bright AMOLED screen and do not want to charge a watch every night.',
        'You run or ride outdoors and want built-in GNSS rather than a phone-tracked route.',
        'You swim, or you want a watch you do not have to take off at the pool.',
        'You want calls and notifications on the wrist from an Android phone or an iPhone.',
      ],
      skip: [
        'You need standalone cellular: this watch has no cellular connection.',
        'You want to make calls through third-party apps from the watch \u2014 Xiaomi says that is unsupported.',
        'You need a medically certified device for heart rhythm or blood oxygen.',
        'You want a small, light dress watch: 2.07 inches is a big screen on a 47.5 mm case.',
      ],
    },
    useCases: [
      {
        heading: 'Where the Redmi Watch 5 fits',
        cards: [
          {
            title: 'Running and cycling',
            body: 'Built-in five-system GNSS, 150+ sports modes and 10 on-wrist running courses, with the phone left at home.',
          },
          {
            title: 'Swimming',
            body: 'A 5ATM rating Xiaomi says covers 18 water sports, in a case that weighs about 33.5 g without the strap.',
          },
          {
            title: 'Everyday wear',
            body: 'Bluetooth calling through the paired phone, 200+ watch faces and a battery Xiaomi rates at 24 days of typical use.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Xiaomi Redmi Watch 5 pros and cons',
      pros: [
        '2.07-inch square AMOLED at 432 x 514, 324 ppi and 1500 nits peak',
        '550 mAh battery rated at 24 days of typical use',
        'Built-in five-system GNSS for phone-free outdoor tracking',
        '5ATM water resistance, rated for 18 water sports',
        'Bluetooth 5.3 calling with a speaker and two microphones',
        'Aluminium alloy frame and a stainless-steel rotating crown',
      ],
      cons: [
        'No Wi-Fi or cellular connection is listed',
        'Calls from third-party apps are not supported',
        'Xiaomi publishes one 24-day battery figure and no heavy-use figure',
        'No charging time is published for this model',
        'The 47.5 mm case and 2.07-inch screen are large on small wrists',
      ],
    },
    buyingTips: {
      heading: 'Buying the Redmi Watch 5 in the US',
      paragraphs: [
        'Check the phone compatibility line before anything else. Xiaomi lists Android 8.0 and above and iOS 12.0 and above, and the watch depends on that Bluetooth link for calls and notifications. It is also worth pairing it once before you rely on it for a race or a swim, so the app and the firmware are up to date.',
        'Then decide which strap you want, and whether you need a second one. All three in-box options are TPU in the same 135-205 mm length, so the choice is colour rather than fit, and the quick-release fitting means you can change it later without tools. Beyond that, the specification list is fixed across colours: the display, battery, sensors and GNSS are the same watch.',
      ],
    },
    faqs: [
      {
        question: 'How long does the Redmi Watch 5 battery last?',
        answer:
          'Xiaomi rates the 550 mAh battery at 24 days in typical usage mode, measured in its own lab and described as a 20% improvement over the Redmi Watch 4. Heavy GPS use, always-on display or frequent calling will reduce that, and Xiaomi does not publish a separate heavy-use figure for this model.',
      },
      {
        question: 'Does the Redmi Watch 5 need a phone?',
        answer:
          'For calls and notifications, yes: Xiaomi states the watch must stay connected to the phone over Bluetooth. Fitness tracking and GNSS work without it, so a run can be recorded with the phone left behind.',
      },
      {
        question: 'Can you swim with the Redmi Watch 5?',
        answer:
          'Xiaomi rates it at 5ATM and says that rating suits 18 water sports, so pool and shallow open-water swimming is within the claim. It is not a diving rating, and the watch is not designed for medical purposes.',
      },
      {
        question: 'Does the Redmi Watch 5 have built-in GPS?',
        answer:
          'Yes. Xiaomi lists built-in GNSS with GPS, Galileo, GLONASS, BeiDou and QZSS, so outdoor workouts track without the paired phone.',
      },
      {
        question: 'Can you take calls on the Redmi Watch 5?',
        answer:
          'Yes, over Bluetooth through the paired phone, using the built-in speaker and two microphones. Xiaomi states that voice calls from third-party apps are not currently supported.',
      },
      {
        question: 'Which phones does the Redmi Watch 5 work with?',
        answer:
          'Xiaomi lists support for smartphones on Android 8.0 and above, or iOS 12.0 and above, paired through the Mi Fitness app.',
      },
      {
        question: 'Does the Redmi Watch 5 have Wi-Fi or cellular?',
        answer:
          'No. Xiaomi\u2019s specification page lists Bluetooth 5.3 as the wireless connection and no Wi-Fi or cellular radio, so anything online goes through the paired phone.',
      },
      {
        question: 'What is in the box with the Redmi Watch 5?',
        answer:
          'Xiaomi lists the watch, a magnetic charging cable and a user manual that includes the warranty notice. A strap is fitted to the watch; the specification page lists a cream white leather strap as a separate accessory.',
      },
    ],
    links: [
      {
        label: 'Audio & Wearables',
        href: '/shop/audio-wearables',
        description: 'The earbuds, headphones and wearables the store carries.',
      },
      {
        label: 'Soundcore R50i spec sheet',
        href: '/quick-look/anker-soundcore-r50i',
        description: 'A pair of budget earbuds to go with the watch.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'anker-soundcore-r50i': {
    productName: 'soundcore R50i',
    heading: 'Anker Soundcore R50i specs, features and buying guide',
    lead: 'The soundcore R50i is Anker\u2019s entry-level true-wireless pair: 10 mm drivers, Bluetooth 5.3, IPX5 water resistance and 10 hours of playback per charge that the case extends to 30. It suits anyone who wants a light everyday pair, a spare for a bag, or a first set of wireless earbuds without paying for noise cancellation.',
    overview: [
      'Each earbud carries a 10 mm driver, and Anker describes the tuning as boosted bass. The soundcore app adds 22 preset equalisers, including the BassUp preset, along with tap-control remapping and a Find My Earbuds feature that makes a lost earbud emit a sound.',
      'Battery figures are 10 hours on a single charge and 30 hours with the case. Anker also lists a fast-charge figure: 10 minutes in the case gives 2 hours of playback. The earbuds support single-earbud mode, so one can be used while the other charges, and a gaming mode in the app lowers the in-game audio delay.',
      'The model is worth pinning down, because the name is shared. Anker\u2019s own support documentation covers the P20i, R50i and P25i under one A3949 user guide, and the P20i product page carries the same 10 mm driver, 30-hour and IPX5 figures. The R50i NC is a different product with active noise cancellation, sold as the P30i in the US.',
    ],
    priceSection: {
      heading: 'What to check before you buy the soundcore R50i',
      paragraphs: [
        'First, be sure which model you are buying. The R50i and the R50i NC have almost the same name and different hardware: the NC adds active noise cancellation, four microphones and a longer total playtime. Anker\u2019s own comparison table lists no noise cancellation for the R50i, so if ANC is the reason you are shopping, check the model number on the listing before ordering.',
        'Second, look at what the listing bundles. The earbuds come with a charging case that has a lanyard attached, and the case is part of the 30-hour figure \u2014 a single charge is rated at 10 hours, not 30. Everything else, including the equalisers and the gaming mode, runs through the soundcore app, so the phone you pair with matters more than the box contents.',
      ],
    },
    keyFacts: [
      { term: 'Drivers', detail: '10 mm dynamic, one per earbud' },
      { term: 'Playtime', detail: '10 hours per charge, 30 hours with the charging case' },
      { term: 'Fast charge', detail: '10 minutes for 2 hours of playback' },
      { term: 'Bluetooth', detail: 'Bluetooth 5.3' },
      { term: 'Water resistance', detail: 'IPX5' },
      { term: 'Microphones', detail: 'Two, with an AI algorithm for calls' },
      { term: 'App', detail: '22 EQ presets, tap-control remapping, Find My Earbuds' },
      { term: 'Noise cancellation', detail: 'None listed for this model' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: '10 mm drivers and 22 equaliser presets',
        body: 'A 10 mm driver is large for budget earbuds, and Anker leans on it: the tuning is described as big bass. The app is where that becomes personal, with 22 presets including BassUp and full control remapping. If you dislike the default sound, the presets are the first thing to try before deciding the earbuds are wrong for you.',
      },
      {
        heading: 'Key features explained',
        title: 'Ten hours, thirty with the case',
        body: 'Anker rates 10 hours per charge and 30 hours total with the case, plus 2 hours of playback from a 10-minute charge. That fast-charge figure is the practical one: it covers a commute or a workout from a case that was nearly empty. The case carries a lanyard, which is unusual at this price and genuinely useful for clipping to a bag.',
      },
      {
        heading: 'Key features explained',
        title: 'Two microphones and an AI algorithm for calls',
        body: 'Call audio runs through two microphones with an AI algorithm that Anker says picks up your voice without you having to shout. There is no noise cancellation here, so this is voice pickup rather than noise removal \u2014 expect calls to be clear in a quiet room and workable, not silent, on a busy street.',
      },
      {
        heading: 'Key features explained',
        title: 'IPX5, and what it does not cover',
        body: 'IPX5 means the earbuds resist water jets. The X is the part people skip: it means dust protection was not tested or not rated, so these are earbuds for rain and sweat rather than for a dusty workshop. They are not rated for swimming, and the case should stay dry.',
      },
    ],
    deepDive: [
      {
        heading: 'R50i or R50i NC: the same name, different product',
        paragraphs: [
          'Anker sells two earbuds whose names differ by two letters. The R50i is the model on this page: 10 mm drivers, two microphones, 10/30 hours and IPX5, with no noise cancellation. The R50i NC adds active noise cancellation, a 10/45-hour rating and IP54, and is sold in the US as the P30i.',
          'If a listing promises noise cancellation and a 45-hour total, it is the NC model and this specification sheet does not describe it. That is worth checking carefully, because the two are often sold side by side and the difference in use is significant: ANC changes commuting and open-plan offices, and it is the feature you would miss most if you bought the wrong one.',
        ],
      },
      {
        heading: 'Single-earbud mode, tap controls and the app',
        paragraphs: [
          'Single-earbud mode is the small feature that makes these practical. Take one earbud out and it keeps playing on its own, which is what you want for a call in the car, a bike ride on a quiet road, or a long day where one earbud is charging while the other works.',
          'Tap controls can be remapped in the soundcore app, so the gestures you actually use can be assigned to play, skip or your voice assistant. The app also holds the 22 equaliser presets and the gaming mode. None of it is required to listen, but all of it is why the earbuds cost what they do rather than less.',
        ],
      },
      {
        heading: 'What soundcore does not publish',
        paragraphs: [
          'The product page reviewed does not list driver impedance, frequency response, codec support or the charging connector. Those are the specifications an enthusiast would ask for first, and their absence is worth knowing about rather than filling in from another source.',
          'What Anker does publish is the practical set: 10 mm drivers, Bluetooth 5.3, 10/30 hours, 10 minutes for 2 hours, IPX5, two microphones and the app features. For a pair at this level that is the information a buyer actually uses, and it is enough to compare against the R50i NC and the P30i on Anker\u2019s own comparison table.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the soundcore R50i, and who should skip it',
      should: [
        'You want a light everyday pair with long battery life and a case that clips to a bag.',
        'You want 10 hours per charge, with 2 hours from a 10-minute top-up.',
        'You want to tune the sound with 22 presets instead of accepting the default.',
        'You want a spare pair for a gym bag, a desk or a car.',
      ],
      skip: [
        'You want active noise cancellation: that is the R50i NC, a different product.',
        'You need dust protection: IPX5 covers water jets and does not rate dust.',
        'You need published codec support or a specific hi-res codec \u2014 Anker does not list one here.',
        'You want a case that charges wirelessly; no wireless charging is documented for this model.',
      ],
    },
    useCases: [
      {
        heading: 'Where the soundcore R50i fits',
        cards: [
          {
            title: 'Commuting and calls',
            body: 'Two microphones with an AI algorithm for voice pickup, and 10 hours per charge with 2 hours from a 10-minute top-up.',
          },
          {
            title: 'Gym and running',
            body: 'IPX5 water-jet resistance for sweat and rain, in-ear tips for a firmer fit, and single-earbud mode when you want one ear free.',
          },
          {
            title: 'A spare pair',
            body: 'A charging case with a lanyard that clips to a bag, and 22 equaliser presets so it can be tuned to taste.',
          },
        ],
      },
    ],
    pros: {
      heading: 'Anker Soundcore R50i pros and cons',
      pros: [
        '10 mm drivers in a budget pair',
        '10 hours per charge and 30 hours with the case',
        'A 10-minute charge gives 2 hours of playback',
        '22 EQ presets and tap-control remapping in the app',
        'IPX5 water resistance',
        'Bluetooth 5.3 and single-earbud mode',
      ],
      cons: [
        'No active noise cancellation',
        'No dust rating is published',
        'Impedance, frequency response and codec support are not published',
        'The 30-hour figure includes the case; a single charge is 10 hours',
        'No wireless charging is documented',
      ],
    },
    buyingTips: {
      heading: 'Buying the soundcore R50i in the US',
      paragraphs: [
        'Confirm the model before you compare prices. The R50i and the R50i NC are routinely sold alongside each other, and only one of them has noise cancellation. Anker\u2019s support documentation covers the P20i, R50i and P25i under the same A3949 guide, so the P20i page is the right place to check the R50i\u2019s hardware figures if the listing is thin.',
        'Then plan around the battery figure honestly: 10 hours per charge, 30 with the case. If you fly long-haul or work a full day on calls, that is enough for the flight and the day but not for a week unplugged, and the 10-minute fast charge is the feature that covers the gap. Install the app on day one so the presets and controls are set up before you need them.',
      ],
    },
    faqs: [
      {
        question: 'Does the soundcore R50i have noise cancellation?',
        answer:
          'No. Anker\u2019s comparison table lists no noise cancellation for the R50i. The R50i NC is a separate product with active noise cancellation, sold in the US as the P30i.',
      },
      {
        question: 'How long does the soundcore R50i battery last?',
        answer:
          'Anker rates 10 hours of playback on a single charge and 30 hours in total with the charging case. A 10-minute charge in the case gives 2 hours of playback.',
      },
      {
        question: 'Is the Soundcore R50i waterproof?',
        answer:
          'No — the earbuds carry an IPX5 rating, which covers water jets. That suits sweat and rain, but the X means dust protection is not rated, and the earbuds are not rated for swimming.',
      },
      {
        question: 'Which Bluetooth version do the soundcore R50i use?',
        answer:
          'Bluetooth 5.3, according to Anker. The earbuds also support single-earbud mode, so one can play while the other charges.',
      },
      {
        question: 'Can you change the sound on the soundcore R50i?',
        answer:
          'Yes. The soundcore app offers 22 preset equalisers, including BassUp, and lets you remap the tap controls. The app also includes a gaming mode and Find My Earbuds.',
      },
      {
        question: 'What is the difference between the R50i and the P20i?',
        answer:
          'Anker\u2019s own support documentation covers the P20i, R50i and P25i under one A3949 user guide, and the P20i product page lists the same 10 mm drivers, 10/30-hour battery and IPX5 rating as the R50i. The names differ by market.',
      },
      {
        question: 'Do the soundcore R50i come with a charging case?',
        answer:
          'Yes. The earbuds ship with a charging case that carries a lanyard, and the case is where the 30-hour total figure comes from. A single charge of the earbuds is rated at 10 hours.',
      },
      {
        question: 'What codecs do the soundcore R50i support?',
        answer:
          'Anker does not publish codec support on the product page reviewed, so this sheet does not state one. Bluetooth 5.3 is the version Anker lists.',
      },
    ],
    links: [
      {
        label: 'Audio & Wearables',
        href: '/shop/audio-wearables',
        description: 'The earbuds, headphones and wearables the store carries.',
      },
      {
        label: 'Redmi Watch 5 spec sheet',
        href: '/quick-look/xiaomi-redmi-watch-5',
        description: 'The budget smartwatch, if you are pairing a wearable with the earbuds.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'samsung-galaxy-z-fold7-256gb': {
    productName: 'Samsung Galaxy Z Fold7',
    heading: 'Samsung Galaxy Z Fold7 specs, features and buying guide',
    lead: 'The Samsung Galaxy Z Fold7 is a book-style foldable with an 8.0-inch main screen, a 6.5-inch cover screen, a 200 MP main camera and a Snapdragon 8 Elite processor in a 215 g body. It is for someone who wants a phone that becomes a small tablet for reading, editing and split-screen work, and who accepts the price and the hinge that come with that.',
    overview: [
      'Samsung builds this model around two screens. The main screen measures 8.0 inches diagonally and the cover screen 6.5 inches at a 21:9 ratio, so the closed phone behaves like a tall, narrow handset and the open one like a small tablet. Both panels are Dynamic AMOLED 2X with a 1–120 Hz adaptive refresh rate and a peak brightness Samsung rates at 2,600 nits.',
      'Inside, Samsung lists a Snapdragon 8 Elite processor customized for Galaxy, 12 GB or 16 GB of memory and 256 GB, 512 GB or 1 TB of storage. The rear camera system is a 200 MP wide sensor with 2x “optical quality” zoom, a 12 MP ultra wide and a 10 MP telephoto with 3x optical zoom, plus a 10 MP camera on each screen. The battery is 4,400 mAh.',
      'The body is the part Samsung talks about most: 8.9 mm folded, 4.2 mm unfolded and 215 g, with an Advanced Armor Aluminum frame, an Armor FlexHinge and Gorilla Glass Ceramic 2 on the front. It ships with One UI 8 and IP48 water and dust resistance. Samsung does not publish a display resolution or a charging wattage for this model on the pages reviewed, so neither appears in the table above.',
    ],
    priceSection: {
      heading: 'What to check before you buy the Galaxy Z Fold7',
      paragraphs: [
        'The storage tier is the first decision, because it is the one that changes the hardware you live with. Samsung sells 256 GB, 512 GB and 1 TB versions, and the memory fitted alongside them is 12 GB or 16 GB rather than a single fixed figure. Read the listing for both numbers: two phones with the same name can differ in memory as well as capacity.',
        'Then check which model and colour you are actually buying. The US listing for this phone is the unlocked version in Blue Shadow, and Samsung also sells Silver Shadow, Jetblack and a Mint colour reserved for Samsung.com. Samsung notes that colour availability and memory or storage options can vary by country and carrier, so a listing that does not name the model is worth questioning before you pay. The S Pen question is settled in the other direction: Samsung states plainly that Galaxy Z Fold7 does not support one.',
      ],
    },
    keyFacts: [
      { term: 'Main screen', detail: '8.0 inches, Dynamic AMOLED 2X, 1–120 Hz, up to 2,600 nits' },
      { term: 'Cover screen', detail: '6.5 inches, 21:9, Dynamic AMOLED 2X, 1–120 Hz' },
      { term: 'Processor', detail: 'Snapdragon 8 Elite, customized for Galaxy' },
      { term: 'Memory and storage', detail: '12 GB or 16 GB of memory; 256 GB, 512 GB or 1 TB of storage' },
      { term: 'Rear cameras', detail: '200 MP wide, 12 MP ultra wide, 10 MP telephoto with 3x optical zoom' },
      { term: 'Front cameras', detail: '10 MP on the cover screen and 10 MP on the main screen' },
      { term: 'Battery', detail: '4,400 mAh typical, 4,272 mAh rated' },
      { term: 'Size and weight', detail: '8.9 mm folded, 4.2 mm unfolded, 215 g' },
      { term: 'Durability', detail: 'IP48 water and dust resistance' },
      { term: 'Software', detail: 'One UI 8 with Galaxy AI' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Two screens, two jobs',
        body: 'The 6.5-inch cover screen is the one you use with the phone shut: Samsung gives it a 21:9 ratio, which is close to a normal premium handset, so typing and scrolling feel familiar. Open the phone and the 8.0-inch main screen takes over for split-screen apps, documents and video. Both run at 1–120 Hz, so the panel slows down when the image is still and speeds up when you scroll. What Samsung does not publish on these pages is the resolution of either panel, so this sheet gives the sizes, the panel type and the refresh rate rather than inventing a pixel count.',
      },
      {
        heading: 'Key features explained',
        title: 'A 200 MP camera on a foldable',
        body: 'Samsung puts a 200 MP wide sensor in the Fold7 and says it is the same camera used in the Galaxy S25 Ultra, supported by the ProVisual Engine in the processor. It is joined by a 12 MP ultra wide and a 10 MP telephoto with 3x optical zoom; Samsung describes a 2x “Optical Quality Zoom” step on the wide camera, which is a crop rather than a second lens. The selfie cameras are 10 MP on the cover screen and 10 MP on the main screen, and Samsung says the inner one now covers a 100-degree field of view, up from 85 degrees on earlier models. How those sensors perform in low light is a claim Samsung makes, not something this page can confirm.',
      },
      {
        heading: 'Key features explained',
        title: 'Thin, light and hinge-led',
        body: 'At 8.9 mm folded and 4.2 mm unfolded, this is the slimmest Z Fold Samsung has shipped; its own comparison page puts the Z Fold6 at 12.1 mm and 239 g against 215 g here. The frame is Advanced Armor Aluminum, the hinge housing is reinforced with what Samsung calls Armor FlexHinge, and the cover glass is Corning Gorilla Glass Ceramic 2 with Gorilla Glass Victus 2 on the back. IP48 is the rating: it covers dust and water, and the 8 in the second digit means it is not rated for immersion in water.',
      },
      {
        heading: 'Key features explained',
        title: 'One UI 8 and the AI features Samsung lists',
        body: 'The phone runs One UI 8, built for both screens rather than the cover screen alone. Samsung lists Photo Assist for generative edits with a side-by-side original, Audio Eraser for removing background noise from videos, Now Brief for routine summaries and Gemini Live with screen sharing. Some of those tools need a Samsung or Google account and a network connection; Samsung states that AI features can process data on the device or in the cloud, and that choice sits in the settings.',
      },
    ],
    deepDive: [
      {
        heading: 'What Samsung does not publish about this phone',
        paragraphs: [
          'Four gaps matter when you are comparing listings. Samsung does not state the display resolution of either screen on the product or comparison pages, so any pixel figure you see elsewhere is not from Samsung. It does not state a charging wattage, only the 4,400 mAh capacity and a claim of up to 24 hours of video playback. It does not list Wi-Fi, Bluetooth, NFC or UWB versions on those pages. And it publishes no US carrier or band table, so if you need a specific network, that has to come from the carrier or from the model number on the box.',
          'None of that makes the phone a mystery; it means those four items belong to the carrier listing or the full user manual rather than to this sheet. Everything in the table above is something Samsung states, and the gaps are listed so you know where the edges are.',
        ],
      },
      {
        heading: 'Is a foldable the right shape for you?',
        paragraphs: [
          'The case for the Fold7 is the 8.0-inch inner screen. Reading a long document, editing a photo, running two apps side by side or watching video on a flight are all better on a screen that size, and the phone still closes into something that fits a pocket. The case against is everything that comes with a hinge: more moving parts, a heavier body than a bar phone, and a crease that Samsung designs around rather than removes.',
          'The published numbers help here. At 215 g it is lighter than the 239 g Z Fold6 Samsung compares it with, and at 8.9 mm folded it is thinner than that model’s 12.1 mm. Those are real improvements for pocketability, and they are measured facts rather than impressions. What they cannot tell you is whether the fold feels right in your hand, which is why the shape of the device is worth trying in person before ordering one.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the Galaxy Z Fold7, and who should skip it',
      should: [
        'You want a phone that opens into an 8.0-inch screen for reading, split-screen apps and editing.',
        'You take a lot of photos and want the 200 MP main sensor with a 3x telephoto alongside it.',
        'You want the lighter, thinner Fold: 215 g and 8.9 mm folded, against 239 g and 12.1 mm on the Z Fold6 Samsung compares it with.',
        'You keep a phone for years and want 512 GB or 1 TB of storage from the start.',
      ],
      skip: [
        'You need S Pen support: Samsung states this model does not have it.',
        'You want a phone you can use in the pool or the shower: IP48 is water resistant, not immersible.',
        'You want the widest possible choice of colours in every retailer: Samsung reserves Mint for its own store.',
        'You prefer a lighter, simpler device with no hinge to look after.',
      ],
    },
    pros: {
      heading: 'Samsung Galaxy Z Fold7 pros and cons',
      pros: [
        '8.0-inch main screen and a 6.5-inch cover screen, both 1–120 Hz Dynamic AMOLED 2X',
        '200 MP wide camera with a 12 MP ultra wide and a 10 MP 3x telephoto',
        'Snapdragon 8 Elite, 12 GB or 16 GB of memory and up to 1 TB of storage',
        '215 g and 8.9 mm folded, the slimmest and lightest Z Fold Samsung has listed',
        'IP48 water and dust resistance and Gorilla Glass Ceramic 2 on the cover',
        'One UI 8 with Samsung’s Photo Assist, Audio Eraser and Now Brief',
      ],
      cons: [
        'Samsung publishes no display resolution for either screen on the pages reviewed',
        'No charging wattage is stated, only the battery capacity and a playback claim',
        'The S Pen is not supported on this model',
        'IP48 does not cover immersion, so it is not a pool or shower phone',
        'Memory and storage options, and colours, can vary by country and carrier',
      ],
    },
    buyingTips: {
      heading: 'Buying the Galaxy Z Fold7 in the US',
      paragraphs: [
        'Decide the storage before you compare prices: 256 GB is the entry tier on the record this page follows, and 512 GB or 1 TB versions are different listings with different hardware inside. Check the memory figure too, because Samsung sells the phone with 12 GB or 16 GB and does not tie that choice to a single capacity in the way buyers often assume.',
        'Then confirm the model and colour. The US unlocked phone is listed in Blue Shadow, and Silver Shadow, Jetblack and the Samsung.com-only Mint sit alongside it. If a listing is vague about whether the phone is carrier-locked, treat that as an open question rather than an assumption, and if you need a specific band or carrier feature, check the carrier page rather than this sheet.',
      ],
    },
    faqs: [
      {
        question: 'How big are the Galaxy Z Fold7 screens?',
        answer:
          'The main screen is 8.0 inches diagonally and the cover screen is 6.5 inches at a 21:9 ratio. Both are Dynamic AMOLED 2X panels with a 1–120 Hz adaptive refresh rate and a peak brightness of 2,600 nits. Samsung does not publish their resolution on the pages reviewed.',
      },
      {
        question: 'Does the Galaxy Z Fold7 support the S Pen?',
        answer: 'No. Samsung states that Galaxy Z Fold7 does not support S Pen.',
      },
      {
        question: 'What processor and memory does the Galaxy Z Fold7 use?',
        answer:
          'A Snapdragon 8 Elite customized for Galaxy, with 12 GB or 16 GB of memory depending on the version. Samsung also offers 256 GB, 512 GB and 1 TB of storage.',
      },
      {
        question: 'Is the Galaxy Z Fold7 water resistant?',
        answer:
          'It carries an IP48 rating from Samsung. That covers dust and water splashes, but the second digit is 8 rather than 9, so it is not rated for immersion.',
      },
      {
        question: 'What cameras does the Galaxy Z Fold7 have?',
        answer:
          'A 200 MP wide camera, a 12 MP ultra wide and a 10 MP telephoto with 3x optical zoom on the back, plus a 10 MP camera on the cover screen and a 10 MP camera on the main screen. Samsung describes a 2x “Optical Quality Zoom” step on the wide camera.',
      },
      {
        question: 'How thick and heavy is the Galaxy Z Fold7?',
        answer:
          'It measures 8.9 mm folded and 4.2 mm unfolded, and weighs 215 g. For comparison, Samsung lists the Galaxy Z Fold6 at 12.1 mm folded and 239 g.',
      },
      {
        question: 'How long does the Galaxy Z Fold7 battery last?',
        answer:
          'Samsung fits a 4,400 mAh battery (4,272 mAh rated) and claims up to 24 hours of video playback. Real-world runtime depends on screen brightness, network and app use, and Samsung publishes no charging wattage for this model on the pages reviewed.',
      },
      {
        question: 'What colours does the Galaxy Z Fold7 come in?',
        answer:
          'Blue Shadow, Silver Shadow and Jetblack, plus Mint, which Samsung sells only through its own store. Samsung notes that colour availability may vary by country or carrier.',
      },
    ],
    links: [
      {
        label: 'Smartphones',
        href: '/shop/smartphones',
        description: 'The phones the store carries, foldables included.',
      },
      {
        label: 'Full product listing',
        href: '/product/samsung-galaxy-z-fold7-256gb',
        description: 'The shop page for this 256 GB unlocked model, with the current listing details.',
      },
      {
        label: 'Galaxy S26 Ultra spec sheet',
        href: '/quick-look/samsung-galaxy-s26-ultra',
        description: 'Samsung’s bar-shaped flagship, if you want the Ultra camera without the hinge.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'playstation-5-disc-console-slim': {
    productName: 'PlayStation 5 Slim',
    heading: 'PlayStation 5 Slim specs, features and buying guide',
    lead: 'The PlayStation 5 Slim with a disc drive is Sony’s smaller PS5: a 1 TB SSD, 16 GB of GDDR6 memory, an AMD RDNA 2 GPU rated at 10.3 TFLOPS and an Ultra HD Blu-ray drive in a 3.2 kg console. It suits anyone who wants the full PS5 feature set, including physical discs and 4K Blu-ray playback, without the original model’s larger shell.',
    overview: [
      'Sony’s specification list is the source for everything here. The console runs an eight-core, sixteen-thread AMD Ryzen Zen 2 CPU at a variable frequency up to 3.5 GHz and an RDNA 2 GPU with ray-tracing acceleration up to 2.23 GHz, which Sony rates at 10.3 TFLOPS. Memory is 16 GB of GDDR6 at 448 GB/s, and storage is a 1 TB SSD with a raw read bandwidth of 5.5 GB/s.',
      'Video output is specified by HDMI 2.1 and covers 4K at 120 Hz, 8K TVs and variable refresh rate. Audio is Sony’s Tempest 3D AudioTech. Networking is Ethernet at 10/100/1000 plus Wi-Fi certified to IEEE 802.11 a/b/g/n/ac/ax, and the console has two USB-C ports on the front and two USB-A ports at 10 Gbps on the back, as Sony’s 2023 specification lists them.',
      'The disc-drive model measures roughly 358 x 96 x 216 mm (width x height x depth, excluding projecting parts) and weighs about 3.2 kg. Sony also publishes the Digital Edition on the same page at 358 x 80 x 216 mm and 2.6 kg, which is the clearest way to see what the drive adds to the size and the weight.',
    ],
    priceSection: {
      heading: 'What to check before you buy the PlayStation 5 Slim',
      paragraphs: [
        'The first question is disc or digital, and it is not cosmetic. The model on this page has a disc drive that Sony specifies for Ultra HD Blu-ray up to 100 GB per disc, plus BD and DVD. The Digital Edition has the same processor, memory and SSD but no drive and a narrower, lighter body. If you own discs, buy the drive model; if you do not, the Digital Edition is the same console in a smaller shell.',
        'The second question is the stand. Sony’s own product image for this console carries the note that the vertical stand is sold separately, so plan for it if the console is going upright. Sony also states that console design varies by model, which matters for the front ports: its 2023 specification lists two USB-C ports, while a later Sony USB guide describes one USB-A and one USB-C on the front. Check the revision on the box if that detail matters to you.',
      ],
    },
    keyFacts: [
      { term: 'CPU', detail: 'AMD Ryzen Zen 2, 8 cores / 16 threads, up to 3.5 GHz' },
      { term: 'GPU', detail: 'AMD Radeon RDNA 2, up to 2.23 GHz, 10.3 TFLOPS, ray tracing' },
      { term: 'Memory', detail: '16 GB GDDR6 at 448 GB/s' },
      { term: 'Storage', detail: '1 TB SSD, 5.5 GB/s raw read' },
      { term: 'Disc drive', detail: 'Ultra HD Blu-ray up to 100 GB per disc, plus BD and DVD' },
      { term: 'Video output', detail: '4K 120 Hz, 8K and VRR over HDMI 2.1' },
      { term: 'Networking', detail: 'Gigabit Ethernet and IEEE 802.11 a/b/g/n/ac/ax Wi-Fi' },
      { term: 'Size and weight', detail: 'Approx. 358 x 96 x 216 mm, 3.2 kg' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'The SSD is the quiet upgrade',
        body: 'Sony fits a 1 TB SSD and quotes a raw read bandwidth of 5.5 GB/s. That figure is the reason PS5 games can stream assets while you play rather than waiting behind a loading screen for a spinning drive, and it is the difference between this console and the previous generation on the storage side. It is also the figure to compare when a game lists a required install size: the drive is fast, but 1 TB fills quickly with modern titles, and Sony’s specification does not promise usable capacity beyond the drive itself.',
      },
      {
        heading: 'Key features explained',
        title: 'RDNA 2 graphics, ray tracing and 120 Hz',
        body: 'The GPU is an AMD Radeon RDNA 2 engine with hardware ray-tracing acceleration, variable frequency up to 2.23 GHz and a peak of 10.3 TFLOPS. On the output side Sony specifies 4K at 120 Hz, 8K TVs and variable refresh rate over HDMI 2.1. Those are capability statements: the frame rate a game reaches depends on the game and the display, and VRR only helps if your TV supports it. What the console guarantees is the interface and the ceiling, not a fixed frame rate for every title.',
      },
      {
        heading: 'Key features explained',
        title: 'A disc drive that plays more than games',
        body: 'The drive reads Ultra HD Blu-ray discs up to 100 GB each, plus standard Blu-ray and DVD. For a household with a film collection that is a second device in one box, and it is the feature the Digital Edition cannot add later in the same way: Sony sells a disc drive for the Digital Edition separately, but the drive model ships with one fitted. Games on disc also install to the SSD, so the drive is a licence and a film player rather than a place games run from.',
      },
      {
        heading: 'Key features explained',
        title: 'Smaller body, same silicon',
        body: 'Sony reduced the volume of this model by more than 30% and the weight by 18% to 24% against the launch console, and the specification shows the result: 358 x 96 x 216 mm and 3.2 kg. The shell is made of four separate cover panels, glossy on top and matte below, which is also what makes Sony’s replacement covers fit. The silicon inside is unchanged, so the slim model is a smaller PS5 rather than a faster one.',
      },
    ],
    deepDive: [
      {
        heading: 'Disc or Digital: the numbers Sony publishes',
        paragraphs: [
          'Sony lists both models on the same page, which makes the comparison unusually clean. The disc console is 358 x 96 x 216 mm and 3.2 kg; the Digital Edition is 358 x 80 x 216 mm and 2.6 kg. The 16 mm difference in height and the 0.6 kg difference in weight are the drive and its housing, and everything else in the specification list is identical: the same CPU, GPU, memory, SSD, video output, audio and networking.',
          'So the decision is about media, not performance. If you buy discs, rent them or watch Ultra HD Blu-ray films, the drive model is the one to get. If every game you play is a download, the Digital Edition is the same console with less to carry.',
        ],
      },
      {
        heading: 'Ports, networking and the model-revision caveat',
        paragraphs: [
          'Sony’s 2023 specification lists two USB-C ports on the front, one at SuperSpeed 10 Gbps and one at Hi-Speed, and two USB-A ports at 10 Gbps on the back. A later Sony support page for PS5 USB ports describes a front USB-A Hi-Speed port plus a front USB-C 10 Gbps port, and notes that the design varies by model. Both are Sony documents; they describe different revisions. If a specific front port matters, check the model number rather than assuming either layout.',
          'Networking is the part that has not changed: gigabit Ethernet for a wired connection and Wi-Fi certified to 802.11ax for wireless. Sony publishes no Bluetooth version and no power-consumption figure in the list reviewed, so those two numbers are absent from this sheet rather than estimated.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the PlayStation 5 Slim, and who should skip it',
      should: [
        'You want a PS5 with a disc drive for physical games, rentals and Ultra HD Blu-ray films.',
        'You want the 1 TB SSD rather than the 825 GB drive of the launch console.',
        'You have a 4K 120 Hz TV with VRR and want to use those features.',
        'You want a smaller, lighter console than the original model: 3.2 kg against the launch console’s larger shell.',
      ],
      skip: [
        'You never use discs: the Digital Edition is the same console at 2.6 kg with no drive.',
        'You want a vertical stand in the box: Sony sells it separately.',
        'You need a specific front-port layout: Sony’s own documents describe more than one revision.',
        'You are looking for a performance upgrade over the launch PS5; the silicon is the same.',
      ],
    },
    pros: {
      heading: 'PlayStation 5 Slim pros and cons',
      pros: [
        '1 TB SSD with 5.5 GB/s raw read bandwidth',
        '16 GB of GDDR6 memory and a 10.3 TFLOPS RDNA 2 GPU with ray tracing',
        '4K 120 Hz, 8K and VRR output over HDMI 2.1',
        'Ultra HD Blu-ray drive that also plays Blu-ray and DVD',
        'About 3.2 kg and 358 mm wide, smaller than the launch console',
        'Gigabit Ethernet and 802.11ax Wi-Fi',
      ],
      cons: [
        'Sony publishes no Bluetooth version or power-consumption figure',
        'The vertical stand is sold separately',
        'Sony’s own documents disagree on the front-port layout between revisions',
        'The drive adds 16 mm of height and about 0.6 kg over the Digital Edition',
      ],
    },
    buyingTips: {
      heading: 'Buying the PlayStation 5 Slim in the US',
      paragraphs: [
        'Start with the model name. “PS5” covers the launch console, this slimmer model and the Digital Edition, and only the last one has no drive. The listing should say disc or digital, and the model number on the box is the definitive answer. If you are buying for a film collection as well as games, check that the drive is described as Ultra HD Blu-ray rather than just Blu-ray.',
        'Then think about the stand and the display. The console can sit horizontally with the supplied feet; going vertical needs Sony’s separate stand. On the display side, 4K 120 Hz and VRR are only useful with a TV that supports them over HDMI 2.1, so check the TV’s port before paying for the console’s ceiling.',
      ],
    },
    faqs: [
      {
        question: 'How much storage does the PS5 Slim have?',
        answer:
          'Sony specifies a 1 TB SSD with a raw read bandwidth of 5.5 GB/s. That is the drive capacity Sony publishes; the space available for games is lower once system software is installed.',
      },
      {
        question: 'Does the PS5 Slim play discs?',
        answer:
          'The disc-drive model does. Sony specifies an Ultra HD Blu-ray drive that reads discs up to 100 GB, plus Blu-ray and DVD. The Digital Edition sold alongside it has no disc drive.',
      },
      {
        question: 'What is the difference between the PS5 Slim and the Digital Edition?',
        answer:
          'The drive and the shell. Sony lists the disc model at 358 x 96 x 216 mm and 3.2 kg, and the Digital Edition at 358 x 80 x 216 mm and 2.6 kg. The CPU, GPU, 16 GB of memory, 1 TB SSD, video output and networking are the same on both.',
      },
      {
        question: 'Does the PS5 Slim support 4K at 120 Hz?',
        answer:
          'Sony specifies support for 4K 120 Hz TVs, 8K TVs and variable refresh rate over HDMI 2.1. Whether a game runs at 120 fps depends on the game, and VRR needs a compatible display.',
      },
      {
        question: 'Is a vertical stand included with the PS5 Slim?',
        answer:
          'No. Sony’s own product image for this console notes that the vertical stand is sold separately. The console can be used horizontally without it.',
      },
      {
        question: 'How much does the PS5 Slim weigh?',
        answer: 'Approx. 3.2 kg for the disc-drive model, against 2.6 kg for the Digital Edition, according to Sony’s specification list.',
      },
      {
        question: 'What Wi-Fi does the PS5 Slim use?',
        answer:
          'Sony lists Wi-Fi certified to IEEE 802.11 a/b/g/n/ac/ax, which includes Wi-Fi 6, plus Ethernet at 10BASE-T, 100BASE-TX and 1000BASE-T.',
      },
      {
        question: 'Does the PS5 Slim have Bluetooth?',
        answer:
          'Sony’s specification list reviewed does not state a Bluetooth version or profile support, so this sheet does not claim one. The DualSense controller connects wirelessly to the console, but the version number is not published on that page.',
      },
    ],
    links: [
      {
        label: 'Gaming Gear',
        href: '/shop/gaming',
        description: 'The consoles, controllers and gaming accessories the store carries.',
      },
      {
        label: 'Full product listing',
        href: '/product/playstation-5-disc-console-slim',
        description: 'The shop page for this console, with the current listing details.',
      },
      {
        label: "Today's deals",
        href: '/deals',
        description: 'The catalog filtered down to products that are discounted right now.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'ugreen-usb-c-hub-5-in-1': {
    productName: 'UGREEN USB-C Hub 5-in-1',
    heading: 'UGREEN USB-C Hub 5-in-1 specs, features and buying guide',
    lead: 'The UGREEN Revodok 105 is a five-port USB-C hub: one HDMI output at up to 4K 30 Hz, one USB-C power-delivery input rated to 100 W, one 5 Gbps USB-A port and two USB 2.0 USB-A ports, in a 58 g aluminium body with a 20 cm built-in cable. It suits a laptop with too few ports for a monitor, a charger and a few peripherals at the same time.',
    overview: [
      'This is a travel hub rather than a dock. The cable is attached, so there is nothing to lose, and the whole thing weighs 58 g. UGREEN builds the housing from aluminium with CNC machining and finishes it in silver. It draws power from the host over USB-C and passes up to 95 W of a 100 W supply through to the laptop, keeping 5 W for its own ports.',
      'The port split is deliberate: one USB-A 3.0 port at up to 5 Gbps for a drive or a fast peripheral, and two USB-A 2.0 ports at up to 480 Mbps for a keyboard, a mouse or a printer. The HDMI port outputs up to 4K at 30 Hz. UGREEN says the USB-A ports are for data and advises against charging devices through them.',
      'Compatibility is Windows, macOS and Linux, plug and play, with no driver listed. For HDMI to work, the host USB-C port has to support video output; a data-only USB-C port will charge and pass data but will not drive a screen.',
    ],
    priceSection: {
      heading: 'What to check before you buy the UGREEN 5-in-1 hub',
      paragraphs: [
        'Check the refresh rate you need before anything else. The HDMI port is specified at 4K 30 Hz, which is fine for documents, spreadsheets and video, and not what you want for a 4K 60 Hz monitor or a high-refresh display. A hub advertising 4K without the number is the one to read carefully.',
        'Then check the host. HDMI output needs a USB-C port with video support, which most recent laptops have and some budget ones do not. Check the charger too: the hub passes through up to 95 W, so a 100 W supply keeps a laptop at full speed while a smaller one will charge more slowly. And count your devices: one fast USB-A port is plenty for a drive, but if you need three fast ports this hub is not the one.',
      ],
    },
    keyFacts: [
      { term: 'Ports', detail: 'HDMI, USB-C PD, one USB-A 3.0 and two USB-A 2.0' },
      { term: 'HDMI', detail: 'Up to 4K at 30 Hz' },
      { term: 'Power delivery', detail: '100 W input, up to 95 W passed through to the laptop' },
      { term: 'USB-A 3.0', detail: 'One port at up to 5 Gbps, data only' },
      { term: 'USB-A 2.0', detail: 'Two ports at up to 480 Mbps, data only' },
      { term: 'Cable', detail: 'Built in, 20 cm' },
      { term: 'Weight', detail: '58 g' },
      { term: 'Systems', detail: 'Windows, macOS and Linux' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Five ports, two speeds',
        body: 'The five ports are not equal, and the difference is the point. One USB-A port runs at USB 3.0 speed, up to 5 Gbps, which is where a portable SSD or a card reader belongs. The other two are USB 2.0 at up to 480 Mbps, which is slow for storage but completely adequate for a keyboard, a mouse, a printer or a dongle. Splitting them this way keeps the hub small and cheap; a hub with three 10 Gbps ports is a different product at a different size.',
      },
      {
        heading: 'Key features explained',
        title: '100 W in, 95 W through',
        body: 'The USB-C PD port takes up to 100 W from your charger and passes up to 95 W to the laptop, because UGREEN reserves 5 W for the hub’s other ports. In practice that means a 100 W laptop charger still delivers close to its full rate through the hub, while a 65 W charger delivers about 60 W to the laptop. It is pass-through charging, not a second power supply: the hub has no battery and cannot charge anything on its own.',
      },
      {
        heading: 'Key features explained',
        title: '4K at 30 Hz, with a host requirement',
        body: 'The HDMI port supports resolutions up to 4K at 30 Hz. Thirty hertz is a presentation and productivity refresh rate: text and video look fine, and fast motion in a game does not. The other half of the sentence matters as much — UGREEN states that the host’s USB-C port must support video output. A USB-C port that carries power and data only will not send a picture through this hub, whatever the adapter.',
      },
      {
        heading: 'Key features explained',
        title: 'Aluminium, 58 g and a cable that stays attached',
        body: 'The body is aluminium, CNC machined, and weighs 58 g with a 20 cm built-in cable. Attached cables are the right choice for a hub that lives in a laptop bag: there is no second cable to forget, and no small connector to bend. The trade-off is that the cable length is fixed, so the hub sits close to the laptop rather than across a desk.',
      },
    ],
    deepDive: [
      {
        heading: 'What the port speeds mean in daily use',
        paragraphs: [
          'A 5 Gbps USB-A port moves roughly 500 MB/s in ideal conditions, which is enough for a portable SSD, a fast flash drive or a camera card reader. The two USB 2.0 ports at 480 Mbps are around 40 MB/s, which is fine for input devices and printers and slow for moving large files. If you plug a hard drive into a USB 2.0 port by mistake, the copy will work — it will just take a lot longer.',
          'That is why the layout suits a desk rather than a studio: keyboard and mouse on the slow ports, one drive on the fast one, the monitor on HDMI, and the charger on the USB-C input. Four devices plus power from a hub the size of a marker pen.',
        ],
      },
      {
        heading: 'Where this hub stops',
        paragraphs: [
          'There is no Ethernet, no SD or microSD reader and no headphone jack. If you need a wired network or a card reader, this is the wrong hub and UGREEN sells larger models that add them. There is also no DisplayPort output, so a monitor that only accepts DisplayPort needs an adapter on the HDMI end.',
          'The honest summary is that the hub covers the five connections most laptop users actually run out of: a screen, power, a mouse, a keyboard and one fast device. Everything beyond that belongs to a dock.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the UGREEN 5-in-1 hub, and who should skip it',
      should: [
        'You need a monitor, a charger and a couple of peripherals from one USB-C port.',
        'You want a hub that lives in a bag: 58 g with an attached 20 cm cable.',
        'You need one fast USB-A port for a drive and slower ports for input devices.',
        'You want pass-through charging so the laptop keeps its own charger and port.',
      ],
      skip: [
        'You need 4K at 60 Hz: this hub is specified at 30 Hz.',
        'You want three fast USB-A ports; only one here runs at 5 Gbps.',
        'You need Ethernet, a card reader or a headphone jack.',
        'Your laptop’s USB-C port does not support video output.',
      ],
    },
    pros: {
      heading: 'UGREEN 5-in-1 hub pros and cons',
      pros: [
        'Five useful ports in a 58 g aluminium body',
        '4K HDMI output for a second screen',
        '100 W power delivery with up to 95 W passed to the laptop',
        'One 5 Gbps USB-A port for fast storage',
        'Built-in 20 cm cable, so nothing to lose',
        'Plug and play on Windows, macOS and Linux',
      ],
      cons: [
        'HDMI is limited to 30 Hz at 4K',
        'Only one USB-A port runs at 5 Gbps; the other two are USB 2.0',
        'No Ethernet, card reader or audio jack',
        'UGREEN does not state the HDMI version',
        'Requires a host USB-C port with video output for the monitor to work',
      ],
    },
    buyingTips: {
      heading: 'Buying a USB-C hub in the US',
      paragraphs: [
        'Read the port list rather than the headline count. “Five in one” can mean five fast ports or, as here, one fast port, two slow ones, a video output and a power input. Match the list to the devices you actually plug in, and check the video specification separately: 4K at 30 Hz and 4K at 60 Hz are different products.',
        'Then check the two limits that catch people out. The host port must support video output for HDMI to work, and the charger you already own sets the charging speed through the hub. If you have a 100 W laptop and a 65 W charger, the hub will not change that; it will just pass through what it receives.',
      ],
    },
    faqs: [
      {
        question: 'Does the UGREEN 5-in-1 hub support 4K at 60 Hz?',
        answer: 'No. UGREEN specifies the HDMI port at up to 4K at 30 Hz, so a 4K 60 Hz monitor will run at 30 Hz through this hub.',
      },
      {
        question: 'How many USB-A ports does the hub have?',
        answer:
          'Three: one USB 3.0 port at up to 5 Gbps and two USB 2.0 ports at up to 480 Mbps. UGREEN lists all three as data ports and advises against charging devices through them.',
      },
      {
        question: 'Does the hub charge a laptop?',
        answer:
          'It passes power through rather than generating it. The USB-C PD input accepts up to 100 W and delivers up to 95 W to the laptop, with 5 W reserved for the hub’s other ports.',
      },
      {
        question: 'Will the HDMI port work with any USB-C laptop?',
        answer:
          'Only if the laptop’s USB-C port supports video output. UGREEN states that requirement explicitly; a data-only USB-C port will not send a picture through the hub.',
      },
      {
        question: 'Does the UGREEN 5-in-1 hub have Ethernet?',
        answer: 'No. The five ports are HDMI, USB-C power delivery, one USB-A 3.0 and two USB-A 2.0. There is no Ethernet, card reader or audio jack on this model.',
      },
      {
        question: 'Does the hub work with a MacBook?',
        answer:
          'UGREEN lists macOS among the supported systems, along with Windows and Linux, and names MacBook Pro, MacBook Air and iMac among compatible devices. The monitor still needs the Mac’s USB-C port to support video output.',
      },
      {
        question: 'What is the cable length on the UGREEN hub?',
        answer: 'The USB-C cable is built in and measures 20 cm, according to UGREEN. The hub weighs 58 g.',
      },
    ],
    links: [
      {
        label: 'Laptops & PCs',
        href: '/shop/laptops',
        description: 'The laptops and desktops this hub is built to extend.',
      },
      {
        label: 'Full product listing',
        href: '/product/ugreen-usb-c-hub-5-in-1',
        description: 'The shop page for this hub, with the current listing details.',
      },
      {
        label: 'AULA F75 Pro spec sheet',
        href: '/quick-look/aula-f75-pro-wireless-keyboard',
        description: 'A 75% mechanical keyboard that pairs with a laptop on a hub like this.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'aula-f75-pro-wireless-keyboard': {
    productName: 'AULA F75 Pro',
    heading: 'AULA F75 Pro specs, features and buying guide',
    lead: 'The AULA F75 Pro is a 75% mechanical keyboard with 81 keys, a metal volume knob and three ways to connect: 2.4 GHz wireless, Bluetooth 5.0 and USB-C. It uses a gasket mount, hot-swappable 3- and 5-pin sockets, pre-lubed Reaper switches and an 8,000 mAh battery, which makes it a compact board for someone who wants to change switches later without buying another keyboard.',
    overview: [
      'A 75% layout keeps the arrow keys and the function row while dropping the number pad and most of the navigation cluster, which is why it fits a smaller desk without giving up the keys most people use. AULA lists 81 keys for this model, with PBT keycaps that are side printed, so the legends face the front edge rather than the top.',
      'Under the keys AULA uses a gasket mount with IXPE, Poron and silicone padding. The published switch is a pre-lubed linear Reaper, and the sockets accept both 3-pin and 5-pin switches, so the board can be re-switched without soldering. Stabilisers are pre-lubed as well, according to AULA.',
      'Connectivity is the other half of the pitch. The keyboard pairs over 2.4 GHz or Bluetooth 5.0 and also runs wired over USB-C, and AULA lists Windows, macOS, Android and iOS as supported systems. The battery is 8,000 mAh, with AULA estimating about 30 hours of use with the backlight on and about 80 hours with it off.',
    ],
    priceSection: {
      heading: 'What to check before you buy the AULA F75 Pro',
      paragraphs: [
        'Check which switch is in the keyboard you are ordering. AULA sells this model in several colour and switch variants on its own store, and the listing reviewed carries the pre-lubed linear Reaper. A different variant may use a different switch, and that changes the feel more than any other specification here.',
        'Then check the layout against your habits. A 75% board has no number pad, so anyone who types figures all day should look at a full-size board instead. On the other side, check the connection you need: 2.4 GHz for a desktop, Bluetooth for a tablet or a laptop, USB-C when the battery is low. AULA publishes no dimensions, weight, polling rate or in-box list for this model, so those details are worth confirming with the seller if they matter to you.',
      ],
    },
    keyFacts: [
      { term: 'Layout', detail: '75%, 81 keys, no number pad' },
      { term: 'Mount', detail: 'Gasket structure with IXPE, Poron and silicone padding' },
      { term: 'Keycaps', detail: 'PBT, side printed' },
      { term: 'Switches', detail: 'Pre-lubed linear Reaper switches, hot-swappable' },
      { term: 'Sockets', detail: '3-pin and 5-pin support' },
      { term: 'Connection', detail: '2.4 GHz, Bluetooth 5.0, USB-C wired' },
      { term: 'Battery', detail: '8,000 mAh; about 30 hours backlit, about 80 hours unlit per AULA' },
      { term: 'Lighting', detail: 'South-facing RGB, 16 static and 10 dynamic modes' },
      { term: 'Software', detail: 'AULA download for remapping and lighting' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'The 75% layout and the knob',
        body: 'Eighty-one keys is a 75% layout: the function row stays, the arrow keys stay, and the number pad and most of the navigation keys go. That is a good compromise for a gaming or writing desk where the mouse needs room, and it keeps the keys most games and shortcuts rely on. The metal knob at the top right handles volume and lighting without a shortcut, which is one of those details that is easy to dismiss until you use it every day.',
      },
      {
        heading: 'Key features explained',
        title: 'Gasket mount, and why it matters',
        body: 'A gasket mount suspends the plate between soft material instead of screwing it directly to the case. AULA pairs it with IXPE, Poron and silicone padding, which is the standard recipe for a softer bottom-out and a lower-pitched sound. The practical effect is a typing feel that gives a little under a hard keystroke rather than stopping dead, and less case resonance. Sound is subjective, but the construction is a real difference from a tray-mounted board at the same price.',
      },
      {
        heading: 'Key features explained',
        title: 'Hot-swap sockets and pre-lubed switches',
        body: 'The sockets take 3-pin and 5-pin switches, so a switch swap is a puller and a few minutes rather than a soldering iron. AULA ships the board with pre-lubed linear Reaper switches and pre-lubed stabilisers, which reduces the scratchiness and rattle a dry board can have out of the box. It also means the keyboard you unbox is closer to the sound most people are trying to build, without a tub of grease and an afternoon.',
      },
      {
        heading: 'Key features explained',
        title: 'Three connections and an 8,000 mAh battery',
        body: 'The 2.4 GHz link is the one to use at a desk: it is a dedicated connection rather than a shared Bluetooth channel. Bluetooth 5.0 is there for a tablet, a phone or a laptop without a free USB port, and USB-C is the fallback when the battery is flat or when you want the most direct connection. The 8,000 mAh cell is large for a 75% board, and AULA estimates about 30 hours with the RGB on and about 80 with it off — figures to plan around rather than measure against.',
      },
    ],
    deepDive: [
      {
        heading: 'What AULA publishes, and what it leaves out',
        paragraphs: [
          'The official listing is strong on construction and light on dimensions. It states the 81-key layout, the gasket structure and its foam layers, PBT side-printed keycaps, the Reaper switch and its pre-lubing, 3- and 5-pin hot-swap support, the three connection modes, Bluetooth 5.0, the 8,000 mAh battery, south-facing RGB with 16 static and 10 dynamic modes, full N-key rollover with anti-ghosting, a Windows-key lock and compatibility with Windows, macOS, Android and iOS.',
          'It does not state the keyboard’s size or weight, the polling rate, or what is in the box. Those are the questions to ask a seller before ordering. On this page they are left out rather than filled with a guess, which is the same rule applied to every other spec sheet in this section.',
        ],
      },
      {
        heading: 'Battery life in practice',
        paragraphs: [
          'Two numbers are published, and the gap between them is the story: about 30 hours with the backlight on, about 80 with it off. If you work eight hours a day with the RGB on, that is roughly four days between charges; turn the lighting off and it stretches to about two weeks of working days. AULA does not publish a charging time or a charge-port specification beyond USB-C, so the honest answer on a recharge is that it depends on the charger you use.',
          'The 8,000 mAh capacity is large for this class of keyboard, and it is the reason the wireless modes are practical rather than a novelty. It is also why the board is likely to be heavier than a small wired 75%; AULA does not publish the weight, so that remains an open question.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy the AULA F75 Pro, and who should skip it',
      should: [
        'You want a compact 75% board that keeps the arrow keys and function row.',
        'You want to try different switches later: the sockets take 3-pin and 5-pin types.',
        'You want one keyboard for a desktop, a laptop and a tablet, over 2.4 GHz, Bluetooth or USB-C.',
        'You want a gasket-mounted board with PBT keycaps and pre-lubed switches as it ships.',
      ],
      skip: [
        'You need a number pad for spreadsheets or accounting.',
        'You need published dimensions or weight before ordering; AULA does not list them.',
        'You want a board with a known polling rate on the spec sheet.',
        'You want a specific switch and cannot confirm which variant a listing carries.',
      ],
    },
    pros: {
      heading: 'AULA F75 Pro pros and cons',
      pros: [
        '75% layout with 81 keys, arrow keys and a function row',
        'Gasket mount with IXPE, Poron and silicone padding',
        'Hot-swappable 3-pin and 5-pin sockets',
        'Pre-lubed Reaper switches and stabilisers',
        '2.4 GHz, Bluetooth 5.0 and USB-C in one board',
        '8,000 mAh battery and south-facing RGB',
      ],
      cons: [
        'No number pad',
        'AULA publishes no dimensions, weight or polling rate',
        'Battery figures are manufacturer estimates, not measured runtime',
        'Several colour and switch variants share the name, so the switch depends on the listing',
        'No in-box contents are listed on the official page reviewed',
      ],
    },
    buyingTips: {
      heading: 'Buying the AULA F75 Pro in the US',
      paragraphs: [
        'Match the variant, not just the name. AULA’s own store lists the F75 Pro in several colourways and with more than one switch option, and the listing reviewed is the version with pre-lubed linear Reaper switches. If you have a preference for linear or tactile feel, confirm the switch before ordering, because the rest of the board is identical.',
        'Then decide how you will connect it. The 2.4 GHz receiver is the right choice for a desktop, Bluetooth 5.0 for a tablet or a laptop, and USB-C for charging or the lowest-latency link. Since AULA does not publish a box contents list, check whether the cable and receiver are included in the specific listing rather than assuming they are.',
      ],
    },
    faqs: [
      {
        question: 'How many keys does the AULA F75 Pro have?',
        answer: 'AULA lists a 75% layout with 81 keys. That includes the function row and the arrow keys, but no number pad.',
      },
      {
        question: 'Is the AULA F75 Pro hot-swappable?',
        answer:
          'Yes. AULA states that the sockets accept both 3-pin and 5-pin switches, so switches can be changed without soldering.',
      },
      {
        question: 'Which switches does the AULA F75 Pro use?',
        answer:
          'The listing reviewed specifies pre-lubed linear Reaper switches with pre-lubed stabilisers. AULA sells other variants of the same model with different switches, so check the exact one you order.',
      },
      {
        question: 'What Bluetooth version does the AULA F75 Pro use?',
        answer: 'Bluetooth 5.0, according to AULA. The keyboard also supports 2.4 GHz wireless and a wired USB-C connection.',
      },
      {
        question: 'How long does the AULA F75 Pro battery last?',
        answer:
          'AULA estimates about 30 hours with the backlight on and about 80 hours with it off, from an 8,000 mAh battery. Those are manufacturer figures rather than measured runtime.',
      },
      {
        question: 'Does the AULA F75 Pro work with a Mac?',
        answer: 'AULA lists Windows, macOS, Android and iOS as supported systems, and provides a software download for remapping keys and controlling the lighting.',
      },
      {
        question: 'Is the AULA F75 Pro a full-size keyboard?',
        answer: 'No. It is a 75% layout, which is compact: it has no number pad and drops most of the navigation cluster to save desk space.',
      },
      {
        question: 'What are the dimensions and weight of the AULA F75 Pro?',
        answer:
          'AULA does not publish either on the official product page reviewed, so this sheet does not state a figure. Ask the seller if you need to know whether it fits a specific desk or tray.',
      },
    ],
    links: [
      {
        label: 'Gaming Gear',
        href: '/shop/gaming',
        description: 'The keyboards, mice and gaming accessories the store carries.',
      },
      {
        label: 'Full product listing',
        href: '/product/aula-f75-pro-wireless-keyboard',
        description: 'The shop page for this keyboard, with the current listing details.',
      },
      {
        label: 'UGREEN USB-C Hub 5-in-1 spec sheet',
        href: '/quick-look/ugreen-usb-c-hub-5-in-1',
        description: 'The five-port hub, if your laptop needs more connections than it has.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  'nintendo-switch-2-console': {
    productName: 'Nintendo Switch 2',
    heading: 'Nintendo Switch 2 specs, features and buying guide',
    lead: 'Nintendo Switch 2 is Nintendo’s current console: a handheld with a 7.9-inch 1080p LCD touch screen that drops into an included dock for up to 4K output on a TV, with 256 GB of internal storage, magnetically attached Joy-Con 2 controllers and GameChat built into the hardware. It launched on June 5, 2025, and the console is the same in every bundle — what changes is the game download that ships with it. This page collects the figures Nintendo publishes, what each current system and bundle contains, and the specifications Nintendo has not released.',
    overview: [
      'Switch 2 keeps the three play modes the Nintendo Switch family is built around, and the differences between them are the first thing to understand. Handheld mode is the console with Joy-Con 2 attached on either side, using the touch screen. Tabletop mode stands the console up on its own kickstand, which Nintendo says opens through 150 degrees so you can set the viewing angle, and the controllers come off for two-player use. TV mode puts the console in the dock and outputs through HDMI to a television. Nintendo’s store listing for the system describes all three, and the dock is in the box with the console rather than sold separately.',
      'The screen is the headline change from the original Switch: Nintendo’s technical specifications list a 7.9-inch wide color gamut LCD with capacitive touch running at 1920 × 1080, with HDR10 support and variable refresh rate up to 120 Hz. Nintendo states that supported games can reach 120 fps at 1920 × 1080 or 2560 × 1440, and that TV mode outputs a maximum of 3840 × 2160 — 4K — at 60 fps. In handheld and tabletop modes, Nintendo’s footnote is explicit that the resolution tops out at 1920 × 1080, following the screen.',
      'The controllers are the other half of the design. Joy-Con 2 attach magnetically rather than sliding onto a rail, and Nintendo’s support documentation notes they are larger than the original Joy-Con and that a release button on the back disengages the magnets. Each controller carries an accelerometer, a gyroscope, HD rumble 2 and a mouse sensor, which Nintendo describes as letting you use a table or your lap as a mouse pad — and both controllers can be used that way at once in compatible games. The right controller adds the C button for GameChat and carries NFC, while the left one is Bluetooth only. Nintendo rates each controller at about 20 hours of battery life.',
      'Storage is 256 GB of UFS internal memory, which Nintendo describes as eight times the capacity of the original Nintendo Switch, with the standard caveat that a portion is reserved for system use. Expansion is deliberately narrow: Nintendo states the slot accepts microSD Express cards only, up to 2 TB, and that older microSD cards can be used solely to copy screenshots and videos from a Nintendo Switch. Nintendo also explains game-key cards in its FAQ: a game-key card holds no game data, only the key that starts the game, so the first launch downloads the game over the internet into internal storage and the card must stay inserted to play.',
      'GameChat is the feature Nintendo leads with, and it is hardware rather than an app. Pressing the C button on the right Joy-Con 2 opens a session, and the console’s built-in monaural microphone uses noise cancellation, echo cancellation and automatic gain control. Nintendo’s FAQ is specific about the requirements: a Nintendo Switch Online membership and a Nintendo Account, text-message verification against the phone number on that account, and sessions that can only involve people on your Friend List. Audio-only sessions support up to 12 people; video needs a compatible USB camera, which Nintendo sells separately, and supports up to four people on screen.',
      'Everything on this page comes from Nintendo’s own pages, read on October 27, 2026: the Switch 2 technical-specifications page, the product and features pages, the Nintendo Store listings for the system and each current bundle, the Switch 2 FAQ, and Nintendo Support articles on console differences and the console layout. We do not test products, so what follows is what Nintendo documents rather than a hands-on verdict, and anything Nintendo does not publish is listed as missing instead of estimated. This site does not sell Nintendo Switch 2, so there is no buy button on this page and no price figure anywhere on it — for what a system or bundle costs today, check Nintendo’s store or a participating retailer.',
    ],
    priceSection: {
      heading: 'Choosing a Nintendo Switch 2: one console, several bundles',
      paragraphs: [
        'The console is identical in every bundle on Nintendo’s store, and so is the accessory list: Nintendo repeats the same “What’s included” block on the system page and on each bundle page, listing the console, Joy-Con 2 (L) in Light Blue, Joy-Con 2 (R) in Light Red, the AC adapter, a USB-C charging cable, the dock, the Joy-Con 2 grip, two Joy-Con 2 straps and an Ultra High Speed HDMI cable. What a bundle adds is a game download, and in some cases a code for three months of Nintendo Switch Online.',
        'That makes the decision straightforward. If you already own Switch 2 games on card or have a library you want to play, the system on its own is the simplest purchase. If you want a game in the box, Nintendo’s current bundles pair the console with Mario Kart World, with Nintendo Switch Sports Resort, or with a “Choose Your Game” download code insert that redeems for one of several games Nintendo names on its own store listing. Nintendo lists each bundle as a saving against buying the parts separately, and its footnotes state that an included Nintendo Switch Online membership renews automatically after the initial term at the then-current rate unless it is cancelled.',
        'Nintendo also sells a themed system rather than a bundle: the Nintendo Switch 2 – The Legend of Zelda – 40th Anniversary Edition, which Nintendo lists as releasing on October 29, 2026. It carries a black and gold dock with the Triforce symbol on the front, patterns inspired by the series on the back of the system and the dock, and Joy-Con 2 controllers in green and gold. Nintendo states plainly that no game is included with it.',
        'Two accessories are worth deciding on at the same time. Storage expansion runs through microSD Express cards only, so if you plan to download a large library, budget for one of those rather than assuming a spare microSD card will work — Nintendo’s own FAQ points out that the older cards can only be used to copy screenshots and videos across. And online play, GameChat and cloud saves all run through Nintendo Switch Online, which is a subscription rather than a one-off purchase.',
        'Finally, check the retailer’s own page before ordering. Nintendo’s bundle showroom names participating retailers alongside its own store, and stock, packaging and any regional difference belong to whoever is selling it. This page deliberately carries no figures: the console is not something this site sells, so there is no verified price to publish and nothing here to buy.',
      ],
    },
    keyFacts: [
      { term: 'Screen', detail: '7.9-inch wide color gamut LCD, capacitive touch, 1920 × 1080, HDR10, VRR up to 120 Hz' },
      { term: 'TV output', detail: 'Up to 3840 × 2160 (4K) at 60 fps through the included dock; 120 fps at 1920 × 1080 or 2560 × 1440' },
      { term: 'Storage', detail: '256 GB (UFS), part reserved for system use, expandable only with microSD Express cards up to 2 TB' },
      { term: 'Battery', detail: '5220 mAh lithium-ion; approximately 2–6.5 hours of play, about 3 hours to charge in sleep mode' },
      { term: 'In the box', detail: 'Console, Joy-Con 2 (L) in Light Blue, Joy-Con 2 (R) in Light Red, Joy-Con 2 Grip, two Joy-Con 2 Straps, dock, AC adapter, USB-C charging cable, Ultra High Speed HDMI cable' },
      { term: 'Released', detail: 'June 5, 2025, according to the Nintendo Store listing for the system' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A 1080p screen indoors, 4K on a TV',
        body: 'Nintendo’s technical specifications describe a 7.9-inch wide color gamut LCD at 1920 × 1080 with HDR10 support and variable refresh rate up to 120 Hz. In TV mode the dock outputs through HDMI at a maximum of 3840 × 2160 (4K) at 60 fps, and Nintendo states that 120 fps is available when 1920 × 1080 or 2560 × 1440 is selected. The caveats are Nintendo’s own and they matter: 4K, HDR and VRR in TV mode need a supported game and a compatible display, frame rate is fixed to a maximum of 60 fps at 4K output, and Nintendo notes that VRR support in TV mode was added by a system update released on September 10, 2026. Handheld and tabletop play stay at 1920 × 1080.',
      },
      {
        heading: 'Key features explained',
        title: 'Joy-Con 2 attach with magnets and work as mice',
        body: 'The controllers attach without a rail. Nintendo’s support article on the differences between the two generations says Joy-Con 2 uses a magnetic connector where Joy-Con slides on, that pressing the release button on the back breaks the magnetic lock, and that Joy-Con 2 are larger than the originals. Each controller has a mouse sensor on its side, and Nintendo states that both can be used for mouse controls at the same time in compatible games, which is unusual enough to be worth knowing before you buy. Battery life is rated at about 20 hours per controller, with a 500 mAh cell that charges while attached to the console or in the Joy-Con 2 charging grip.',
      },
      {
        heading: 'Key features explained',
        title: 'GameChat runs from a dedicated button',
        body: 'GameChat is voice chat, screen sharing and video chat built into the system rather than an app you install. Nintendo’s product page says the C button on the right Joy-Con 2 starts a session, and that the built-in microphone auto-adjusts volume and filters noise. The requirements are laid out in Nintendo’s FAQ: a Nintendo Switch Online membership, a Nintendo Account, text-message verification for setup, and sessions that can only include people on your Friend List. Audio-only sessions support up to 12 people; video chat and screen sharing with up to four people needs a compatible USB camera, which Nintendo lists as a separate purchase. Nintendo’s privacy answers add that the microphone only becomes active when a user enables it, and that the system has no always-listening voice commands.',
      },
      {
        heading: 'Key features explained',
        title: 'The dock brings TV mode, a LAN port and two USB ports',
        body: 'The dock is included with the console, and Nintendo’s specifications list its ports: two USB ports (USB 2.0 compatible) on the side, the system connector, an AC adapter port, an HDMI port and a LAN port. That LAN port is how Nintendo says a wired internet connection is made in TV mode, which is worth knowing if your wireless setup struggles with online play. The dock itself weighs about 0.84 lb and measures roughly 4.5 inches tall, 7.9 inches wide and 2 inches thick, with the feet adding 0.08 inch to the height. Nothing else is needed for TV mode: Nintendo states that the console outputs video through the HDMI connector when docked, and the Ultra High Speed HDMI cable is in the box.',
      },
      {
        heading: 'Key features explained',
        title: '256 GB that cannot be expanded with any old card',
        body: 'Internal storage is 256 GB of UFS memory, and Nintendo notes that part of it is reserved for system use — so the figure you can fill is smaller than the number on the box. Expansion is the part that catches people out. Nintendo states that the microSD Express card slot is compatible with microSD Express cards only, up to 2 TB, and that microSD cards which are not Express-compatible can only be used to copy screenshots and videos from a Nintendo Switch. The support article on console differences notes that Express cards are marked “EX” or “Express” on the card itself, which is the quickest way to check what you already own.',
      },
    ],
    deepDive: [
      {
        heading: 'Nintendo Switch 2 dimensions and weight',
        paragraphs: [
          'Nintendo publishes a size and a weight for the console and for every accessory that comes in the box, and — unlike some manufacturers — labels each figure as tall, wide or thick instead of leaving the order for you to guess. The table below keeps those labels, so every entry reads width, height and depth in Nintendo’s own terms.',
          'Nintendo gives these figures in inches and in pounds or ounces, and the centimetre and gram values here are converted from them rather than published by Nintendo. The console’s thickness is one figure with a caveat attached: Nintendo footnotes the maximum thickness from the tip of the control sticks to the protruding parts of the ZL/ZR buttons as 1.2 inches, which is what you would measure if you were checking whether a case has room.',
          'Two weights describe the console: Nintendo lists approximately 0.88 lb on its own and approximately 1.18 lb with both Joy-Con 2 controllers attached. The dock is nearly as heavy as the console at approximately 0.84 lb, which is worth factoring in when you are deciding between a hard case and a sleeve for travel.',
        ],
        table: {
          head: ['Model', 'Width', 'Height', 'Depth', 'Weight'],
          rows: [
            ['Nintendo Switch 2 (with Joy-Con 2 attached)', '10.7 in (27.18 cm)', '4.5 in (11.43 cm)', '0.55 in (1.40 cm)', '1.18 lb (535 g)'],
            ['Nintendo Switch 2 Dock', '7.9 in (20.07 cm)', '4.5 in (11.43 cm)', '2 in (5.08 cm)', '0.84 lb (381 g)'],
            ['Joy-Con 2 controller', '0.56 in (1.42 cm)', '4.57 in (11.61 cm)', '1.2 in (3.05 cm)', '2.3 oz / 2.4 oz (65 g / 68 g)'],
            ['Joy-Con 2 Grip', '5.67 in (14.40 cm)', '4.57 in (11.61 cm)', '1.58 in (4.01 cm)', '3.35 oz (95 g)'],
            ['Joy-Con 2 Strap', '0.65 in (1.65 cm)', '4.6 in (11.68 cm)', '0.28 in (0.71 cm)', '0.25 oz (7 g)'],
          ],
        },
      },
      {
        heading: 'The current systems and bundles, and what each one adds',
        paragraphs: [
          'Nintendo’s store lists the console on its own, three system-and-game bundles and one themed system, and the hardware block is the same in all of them. The table below is the accessory list Nintendo repeats on every one of those pages, plus whatever the specific package adds on top.',
          'The practical difference between the two game bundles that include a Nintendo Switch Online code (Mario Kart World and Nintendo Switch Sports Resort) and the “Choose Your Game” bundle is how the game is chosen. The first two name the game and include a full download of it; the third ships a “Choose One” download code insert that Nintendo says can be redeemed for a digital version of one of several Switch 2 games, with the games named on Nintendo’s own store page for the bundle. If you are buying for a specific game, check that page before you order rather than assuming the list is fixed.',
          'The 40th Anniversary Edition is a different proposition because Nintendo states that no game is included. What you are paying for there is the design: the dock, the back of the system and the controllers carry artwork inspired by the series, and the Joy-Con 2 pair is green and gold rather than the standard light blue and light red. Everything else in the box is the same list.',
        ],
        table: {
          head: ['System or bundle', 'Game included', 'What it adds to the standard box contents', 'Listed by Nintendo'],
          rows: [
            ['Nintendo Switch 2', 'None', 'Nothing — console and accessories only', 'On sale since June 5, 2025'],
            ['Nintendo Switch 2 + Mario Kart World Bundle', 'Mario Kart World, full digital download', 'A code for three months of Nintendo Switch Online (Individual)', 'Bundle release date September 18, 2026'],
            ['Nintendo Switch 2: Choose Your Game Bundle', 'One game, chosen with the included download code insert', 'The “Choose One” download code insert', 'On Nintendo Store under SKU 128060'],
            ['Nintendo Switch 2 + Nintendo Switch Sports Resort Bundle', 'Nintendo Switch Sports Resort, full download', 'A code for three months of Nintendo Switch Online (Individual)', 'Bundle release date October 22, 2026'],
            ['Nintendo Switch 2 – The Legend of Zelda – 40th Anniversary Edition', 'None — Nintendo states no game is included', 'Themed dock, system back panel and green and gold Joy-Con 2', 'Releases October 29, 2026'],
          ],
        },
      },
      {
        heading: 'TV mode, 4K and 120 fps: the footnotes decide',
        paragraphs: [
          'The numbers on the box are real, but Nintendo attaches conditions to every one of them, and reading those conditions is the difference between a system that does what you expect and one that does not.',
        ],
        subsections: [
          {
            heading: '4K needs the right game and the right television',
            paragraphs: [
              'Nintendo states that 3840 × 2160 output is available in supported games and requires a compatible display, and that the frame rate is fixed to a maximum of 60 fps when 4K is selected. So a 4K television on its own is not enough: the game has to support it. HDR10 comes with the same condition, and Nintendo’s FAQ adds that HDR requires a compatible screen when playing in TV mode.',
              'Nintendo’s explanation of what 4K means is worth quoting because it sets expectations: 4K is four times the resolution of 1080p, and it only applies to the image sent to the television. The console’s own screen is a 1080p panel, so handheld play is unaffected.',
            ],
          },
          {
            heading: 'Variable refresh rate arrived by update',
            paragraphs: [
              'The technical-specifications page lists VRR up to 120 Hz, and Nintendo notes in two places — the features page and the FAQ — that VRR support in TV mode was added by a system update released on September 10, 2026. In handheld and tabletop modes VRR is available on the console’s own screen. In TV mode it needs a compatible television, and VRR support varies by game.',
              'The 120 fps figure follows the same rule. Nintendo states that the highest frame rate is 120 fps in compatible games, that frame rate differs from game to game, and that the ceiling is 60 fps at 4K. Nintendo Switch 2 Edition games and some Nintendo Switch games can take advantage of the extra performance, but Nintendo’s own wording is that improvements vary depending on the software.',
            ],
          },
          {
            heading: 'Ports, thermals and the second USB-C connector',
            paragraphs: [
              'The console has two USB-C connectors, and Nintendo’s specifications are explicit about the split: the bottom port charges the console and connects it to the dock, while the top port is for accessories or for charging. Nintendo’s features page adds the detail that matters for tabletop play — the included AC adapter can be plugged into the top port so you can keep playing while the console charges in that mode.',
              'Nintendo’s console diagram also locates the parts you might need to find in a hurry: the game card slot and its cover, the microSD Express card slot, the stand, the magnetic connectors, the brightness sensor, the air vent and air intake, the audio jack and the speakers. Nintendo lists the operating environment as 41–95 °F at 20–80% humidity, and the audio jack as a 3.5 mm four-contact stereo mini-plug on the CTIA standard — with the plain note that Nintendo cannot guarantee functionality with every product.',
            ],
          },
        ],
      },
      {
        heading: 'Storage, game cards and what carries over from Nintendo Switch',
        paragraphs: [
          'The game card slot is backward compatible in one direction and not the other. Nintendo states that both Nintendo Switch 2 and Nintendo Switch game cards can be inserted, and its FAQ explains what happens when you get it wrong: a game card for a Switch 2 exclusive will not run in a Nintendo Switch at all, while a Switch 2 Edition card in a Nintendo Switch plays the original Switch version of the game without the enhancements.',
          'Nintendo’s support article adds a quick visual way to tell them apart. Switch 2 game cartridges are red and carry the Switch 2 logo; game-key cartridges look the same but print a key symbol on them; Nintendo Switch cartridges are grey with the Switch logo. Game-key cards are the ones to watch for if you buy physical: Nintendo’s FAQ says the card contains only the key, the game downloads on first launch, an internet connection and enough free space are required, and the card must stay inserted to play. Save data lives in the console’s internal storage, not on the card.',
          'Accessories are a mixed bag by design. Nintendo states that select Nintendo Switch accessories can continue to be used with Switch 2, but that Joy-Con 2 and the Nintendo Switch 2 Pro Controller cannot be used with a Nintendo Switch — and while Joy-Con can be paired wirelessly to Switch 2, the reverse is not possible. The AC adapters are the clearest example of the nuance: the Switch 2 adapter works with both systems, but Nintendo notes that the older Switch adapter, while able to charge the console directly, cannot be used with the Switch 2 dock because of the difference in power output.',
        ],
        subsections: [
          {
            heading: 'Which memory card to buy',
            paragraphs: [
              'Only microSD Express. Nintendo states the slot accepts microSD Express cards up to 2 TB, that non-Express microSD cards can only be used to copy screenshots and videos from a Nintendo Switch, and that officially licensed products are recommended. The support article notes Express cards are marked “EX” or “Express” on the card, which is the fastest way to sort what you have from what you need.',
            ],
          },
          {
            heading: 'What comes across from an existing Switch',
            paragraphs: [
              'Nintendo Switch Online members can continue to use the service on Switch 2, and Nintendo states that the console plays both physical and digital Nintendo Switch games — with the caveat printed on the same page that some Nintendo Switch games may not be supported or fully compatible. Nintendo’s FAQ confirms that selected Nintendo Switch accessories remain usable, and that save data handled through the existing transfer tools carries over. If your library is mostly physical Switch cards, the new console will run them; if it is a mix, check Nintendo’s compatibility information before assuming a specific title behaves identically.',
            ],
          },
        ],
      },
      {
        heading: 'What Nintendo has not published, and why it is missing here',
        paragraphs: [
          'A specification sheet is only as useful as the gaps it admits to. Nintendo’s technical-specifications page is unusually detailed on the physical side — screen, ports, sensors, battery, weights and the size of every accessory — but it stops short on the silicon. Where those divisions are, the page says only this: “Custom processor made by NVIDIA.” There are no CPU or GPU clock speeds, no core counts and no memory capacity figure, so this page states none. Reporting and teardowns elsewhere carry estimates of their own, but Nintendo has not confirmed any of them and they are deliberately left out here rather than presented as specifications.',
          'A few other things are absent on purpose. Nintendo publishes no water or dust resistance rating for the console, so treat it as an indoor device and keep it away from sinks and spills. There is no storage read or write speed figure, only the capacity and the UFS standard. Battery capacity is published for the console and each Joy-Con 2, but runtime is a range because Nintendo says it depends on the games you play. And Nintendo’s product pages carry no warranty term: warranty support is handled region by region through Nintendo Support rather than stated as a product specification.',
          'One omission is worth calling out because it is easy to miss. Nintendo’s pages describe Joy-Con 2 colours in detail — the standard pair in Light Blue and Light Red, plus the sets Nintendo sells separately in Light Purple and Light Green and in Blue and Light Yellow — but nowhere on the pages read for this sheet does Nintendo state the colour of the console body itself. That leaves the console colour unverified here rather than repeated from a secondary source.',
        ],
      },
    ],
    buyers: {
      heading: 'Who should buy Nintendo Switch 2, and who should skip it',
      should: [
        'Households that play on a television and on the move: the dock is in the box, so the same console covers both without a second purchase.',
        'Anyone with a Nintendo Switch library, since Nintendo states the game card slot takes both generations of card and that compatible Switch games play on Switch 2.',
        'Groups who play together regularly: up to 12 people can join a GameChat session with audio only, and tabletop mode turns one console into a two-player screen.',
        'Buyers who want 120 fps or HDR in the living room and own a compatible television, because that is where the extra output modes live.',
        'People who prefer physical games: the console reads Switch 2 and Switch cards, and Nintendo explains exactly how game-key cards behave before you buy one.',
      ],
      skip: [
        'Anyone who wants the biggest possible install library without buying a card: expansion is microSD Express only, and older microSD cards cannot store games on this system.',
        'Households without Nintendo Switch Online: online play, GameChat and cloud saves all run through the subscription.',
        'Buyers expecting published chip or memory figures to compare against a PC or a phone — Nintendo does not release them.',
        'Anyone hoping to reuse Joy-Con 2 on an older system: Nintendo states they cannot be used with a Nintendo Switch, and the Switch 2 Pro Controller cannot either.',
        'People who need video chat in the box — Nintendo lists a compatible USB camera as a separate purchase.',
      ],
    },
    useCases: [
      {
        heading: 'What each setup looks like in practice',
        cards: [
          { title: 'The living-room console', body: 'Docked, output over HDMI at up to 4K at 60 fps in supported games, with the dock’s LAN port available if wireless struggles with online matches.' },
          { title: 'Commuting and travel', body: 'Joy-Con 2 attached, up to 2–6.5 hours of play on Nintendo’s figures, and the top USB-C port free for the included AC adapter.' },
          { title: 'Tabletop with a friend', body: 'Kickstand out to an angle that suits the table, controllers detached, and one console acting as the screen for two players.' },
          { title: 'Playing with people further away', body: 'GameChat from the C button, with up to 12 on audio and a compatible USB camera added for video with up to four.' },
          { title: 'Already own a Nintendo Switch', body: 'Switch cards still fit and compatible Switch games play, while Joy-Con 2 and the new Pro Controller stay on the new system.' },
        ],
      },
    ],
    pros: {
      heading: 'Nintendo Switch 2 pros and cons',
      pros: [
        '7.9-inch 1920 × 1080 wide color gamut LCD with HDR10 support and VRR up to 120 Hz',
        'Dock included, with HDMI output up to 4K at 60 fps and a LAN port for wired internet in TV mode',
        'Joy-Con 2 attach magnetically and work as mice, with both controllers usable as mice at once in compatible games',
        'The game card slot reads both Nintendo Switch 2 and Nintendo Switch cards, so an existing physical library still works',
        'Exactly the same accessory list — dock, grip, straps, AC adapter, USB-C and HDMI cables — ships with every system and bundle',
        'Publishes concrete, labelled dimensions and weights for the console and every accessory in the box',
      ],
      cons: [
        'Storage expansion is microSD Express only; older microSD cards cannot be used to store games',
        'Nintendo publishes no chip, clock speed or memory capacity figures beyond “Custom processor made by NVIDIA”',
        '4K, HDR and VRR in TV mode all need a supported game and a compatible display, and 4K is capped at 60 fps',
        'GameChat needs a Nintendo Switch Online membership, a Nintendo Account and telephone verification before it works',
        'Video chat and screen sharing need a compatible USB camera, which is sold separately',
        'No water or dust resistance rating is published, and Nintendo’s product pages state no warranty term',
      ],
    },
    buyingTips: {
      heading: 'Before you order a Nintendo Switch 2',
      paragraphs: [
        'Start with the bundle question, because it is the only real choice. The console and the accessory list are identical in every option Nintendo lists, so the price difference buys a game or a different design rather than different hardware. If the game you want is one Nintendo ships inside a bundle, that is the version to take. If no bundle names a game you want, buy the system on its own rather than paying for a download you will not use.',
        'Then plan the two things that are not in the box. A microSD Express card is the only card that can hold games, so decide on capacity now if you download rather than buy on card. Nintendo’s own figures put a 256 GB internal drive against modern game sizes, and its footnote that part of that storage is reserved for the system means the usable figure is lower than the printed number. A Nintendo Switch Online membership is the second: it is what makes online play, GameChat and cloud saves work, and Nintendo states that any membership included with a bundle renews automatically after the initial term unless it is cancelled.',
        'Check your television before expecting the headline output. 4K at 60 fps needs a compatible display and a supported game, HDR is the same, and VRR in TV mode needs both a compatible television and a system update that Nintendo released on September 10, 2026 — so keep the console’s firmware current. If your screen does not support any of that, the console still plays in TV mode at 1080p, and the handheld experience is unchanged either way.',
        'Finally, treat the silicon as unknown. There is no published RAM, storage speed or clock speed to compare here, and figures you see quoted elsewhere are estimates rather than Nintendo specifications. Judge this console on what Nintendo does publish — the screen, the storage, the ports, the dimensions, the battery and the game compatibility — and on the games you actually want to play.',
      ],
    },
    faqs: [
      {
        question: 'How much does the Nintendo Switch 2 cost?',
        answer:
          'Nintendo’s US store listed the system on its own at $499.99 when it was checked for this page on October 28, 2026, and the current bundles run from $499.99 to $549.99. Nintendo sets those suggested retail prices, a retailer may charge something else, and none of them includes tax or shipping. The console and the box contents are identical in every option: the extra money buys a game download, or the themed shell of the 40th Anniversary Edition.',
      },
      {
        question: 'How much do the Nintendo Switch 2 bundles cost?',
        answer:
          'Nintendo’s US store listed them on October 28, 2026: the Mario Kart World bundle at $549.99, the Nintendo Switch Sports Resort bundle at $529.99 and the Legend of Zelda 40th Anniversary Edition at $519.99. The Choose Your Game bundle is $499.99 — its launch price, unchanged on Nintendo’s store when this page was checked — and Nintendo calls it a limited-time bundle while supplies last. None of them is different hardware; they differ by the game download, and the Zelda Edition includes no game at all.',
      },
      {
        question: 'What are the Nintendo Switch 2 specs and price?',
        answer:
          'Nintendo lists a 7.9-inch 1920 × 1080 LCD touch screen with HDR10 and variable refresh rate up to 120 Hz, 256 GB of internal UFS storage expandable with microSD Express cards up to 2 TB, a dock that outputs up to 3840 × 2160 (4K) at 60 fps, and a 5220 mAh battery rated at approximately 2 to 6.5 hours. On price, Nintendo’s US store listed the console on its own at $499.99 when checked for this page on October 28, 2026, and the current bundles run from $499.99 to $549.99.',
      },
      {
        question: 'How big is the Nintendo Switch 2 screen?',
        answer:
          'Nintendo lists a 7.9-inch wide color gamut LCD with capacitive touch, running at 1920 × 1080, with HDR10 support and variable refresh rate up to 120 Hz. Handheld and tabletop play top out at that 1920 × 1080 resolution, which follows the screen.',
      },
      {
        question: 'How much storage does Nintendo Switch 2 have?',
        answer:
          '256 GB of internal UFS storage. Nintendo notes that a portion is reserved for system use, so the space you can fill is smaller than that figure. Expansion is with microSD Express cards only, up to 2 TB; non-Express microSD cards can only be used to copy screenshots and videos from a Nintendo Switch.',
      },
      {
        question: 'What is in the box with Nintendo Switch 2?',
        answer:
          'Nintendo lists the same contents on the system page and on every bundle page: the Nintendo Switch 2 console, Joy-Con 2 (L) in Light Blue, Joy-Con 2 (R) in Light Red, the Nintendo Switch 2 AC adapter, a USB-C charging cable, the Nintendo Switch 2 dock, the Joy-Con 2 grip, two Joy-Con 2 straps and an Ultra High Speed HDMI cable. Games are sold separately unless the bundle names one.',
      },
      {
        question: 'Do the Nintendo Switch 2 bundles differ in hardware?',
        answer:
          'No. The console and the accessory list are identical in every system and bundle Nintendo lists; they differ by the game download that comes with them, and in two cases by a code for three months of Nintendo Switch Online. The one exception is the Legend of Zelda 40th Anniversary Edition, which is a themed system — a black and gold dock with the Triforce symbol and green and gold Joy-Con 2 — and which Nintendo states includes no game.',
      },
      {
        question: 'Does Nintendo Switch 2 play Nintendo Switch games?',
        answer:
          'Yes, for compatible titles. Nintendo states that the console plays both physical and digital Nintendo Switch games and that the game card slot takes both generations of card, with the printed caveat that some Nintendo Switch games may not be supported or fully compatible. A Switch 2 exclusive game card will not run in a Nintendo Switch, and a Switch 2 Edition card in an older system plays the original Switch version without the enhancements.',
      },
      {
        question: 'Does Nintendo Switch 2 need a dock to play on a TV?',
        answer:
          'Yes. Nintendo states that video is output through the HDMI connector when the console is in TV mode, and the dock that provides that connector is included with the system. Its ports are two side USB ports, the system connector, the AC adapter port, an HDMI port and a LAN port. Handheld and tabletop modes need no dock at all.',
      },
      {
        question: 'How much does Nintendo Switch 2 weigh?',
        answer:
          'Nintendo lists approximately 0.88 lb for the console on its own and approximately 1.18 lb with both Joy-Con 2 controllers attached — about 399 g and 535 g. Each Joy-Con 2 is 2.3 oz (the left) or 2.4 oz (the right), the grip is approximately 3.35 oz, a strap is approximately 0.25 oz, and the dock is approximately 0.84 lb.',
      },
      {
        question: 'When did Nintendo Switch 2 release?',
        answer:
          'June 5, 2025, according to the Nintendo Store listing for the system. The current system-and-game bundles carry their own later release dates on Nintendo’s store — September 18, 2026 for the Mario Kart World bundle and October 22, 2026 for the Nintendo Switch Sports Resort bundle — and the Legend of Zelda 40th Anniversary Edition is listed for October 29, 2026.',
      },
      {
        question: 'How long does the Nintendo Switch 2 battery last?',
        answer:
          'Nintendo lists a 5220 mAh lithium-ion battery and a battery life of approximately 2 to 6.5 hours, adding that these are rough estimates that depend on the games you play. Charging takes approximately three hours while the system is in sleep mode. Each Joy-Con 2 has a 500 mAh battery rated at about 20 hours, and charges while attached to the console or in the Joy-Con 2 charging grip.',
      },
      {
        question: 'What are the dimensions of Nintendo Switch 2?',
        answer:
          'Nintendo gives labelled figures in inches: the console is approximately 4.5 inches tall, 10.7 inches wide and 0.55 inches thick with Joy-Con 2 attached, which converts to about 11.43 cm, 27.18 cm and 1.40 cm. The maximum thickness from the tip of the control sticks to the protruding parts of the ZL/ZR buttons is 1.2 inches. The dock is approximately 4.5 inches tall, 7.9 inches wide and 2 inches thick, and each Joy-Con 2 is approximately 4.57 inches tall, 0.56 inches wide and 1.2 inches thick.',
      },
      {
        question: 'Does Nintendo Switch 2 have 4K?',
        answer:
          'It outputs up to 3840 × 2160 — 4K — at a maximum of 60 fps when docked, in supported games and with a compatible display. Nintendo states that 120 fps is available when 1920 × 1080 or 2560 × 1440 is selected, and that HDR10 and VRR up to 120 Hz also depend on the game and, in TV mode, on a compatible television. VRR support in TV mode was added by a system update released on September 10, 2026.',
      },
    ],
    links: [
      {
        label: 'PlayStation 5 (Slim) spec sheet',
        href: '/quick-look/playstation-5-disc-console-slim',
        description: 'The other current home console in the Quick Look section, with its own verified specifications.',
      },
      {
        label: 'Gaming Gear',
        href: '/shop/gaming',
        description: 'The controllers, keyboards and gaming accessories this site covers.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse the rest of the Quick Look section.',
      },
    ],
  },

  // ── Cars (2026 US model year) ─────────────────────────────────────────────
  // Ten guides for the car spec sheets, added 2026-11-24. Each one is written
  // for a US buyer from the manufacturer's own pages, and each quotes prices
  // ONLY under the informational-entry exception at the top of this file: an
  // attributed, dated starting MSRP from the maker's own site, with the fees it
  // excludes named in the same breath. Nothing here is a road test — no car page
  // claims the site drove the vehicle.
  'tesla-model-y-2026': {
    productName: 'Tesla Model Y',
    heading: '2026 Tesla Model Y: configurations, range and buying guide',
    lead: 'The 2026 Tesla Model Y is a five-seat electric SUV sold in the US in six configurations, from a rear-wheel-drive car rated at 321 miles of EPA range to a six-seat long-wheelbase L Premium. It suits drivers who can charge where they park and who want a quiet, quick family car rather than a petrol SUV.',
    overview: [
      'Tesla no longer sells one Model Y with options bolted on. Its US configurator lists six separate configurations: the standard car with one motor or two, two Premium versions with the longer equipment list, the Performance, and the L Premium with a longer wheelbase and six seats. This page describes and prices all six, and every figure comes from tesla.com rather than from a test drive.',
      'The three numbers that decide most of the choice are range, charging and size. Tesla quotes 321 miles for the rear-wheel-drive car on its 18-inch wheels, 327 miles for the Premium all-wheel drive and 306 miles for the Performance, which trades range for a 3.3-second 0–60 mph time. Cargo space is 74 cubic feet behind the first row, and the car is 188.7 inches long — roughly the footprint of a mid-size petrol SUV.',
      'The one thing to fix in your head before reading any Model Y price: Tesla publishes vehicle prices before its Destination and Order fees. Tesla’s own footnote shows the gap on the most expensive version — $61,990 on the configurator, $63,630 once those fees are added — so the number on the screen is not the number you sign for.',
    ],
    priceSection: {
      heading: '2026 Model Y prices and the fees Tesla adds afterwards',
      paragraphs: [
        'Read on November 24, 2026, Tesla’s US configurator listed the rear-wheel-drive Model Y at $39,990, the all-wheel drive at $41,990, the Premium rear-wheel drive at $45,990, the Premium all-wheel drive at $49,990, the Performance at $57,990 and the L Premium at $61,990. All six are vehicle prices, before tax and before Tesla’s Destination and Order fees.',
        'Those fees are not trivial. Tesla does not split them on the pages used here; the only worked example it publishes is the L Premium at $63,630 including Destination and Order fees, which is $1,640 above the vehicle price. Expect a similar gap on the other configurations rather than treating the listed figure as drive-away. Extra-cost paint, the Black and White interior, a tow hitch and the Full Self-Driving (Supervised) software can all push it higher again.',
        'Tesla has repriced the Model Y several times during 2026, so treat any figure on any page, including this one, as a snapshot with a date on it. Check the configurator on the day you order.',
      ],
    },
    keyFacts: [
      { term: 'Configurations', detail: 'Six: rear-wheel drive, all-wheel drive, Premium rear-wheel drive, Premium all-wheel drive, Performance and L Premium' },
      { term: 'EPA range', detail: '321 mi (rear-wheel drive), 327 mi (Premium all-wheel drive), 306 mi (Performance)' },
      { term: 'Seats', detail: 'Five, or six in the L Premium' },
      { term: 'Cargo', detail: '74 cu ft behind the first row' },
      { term: 'Peak charging', detail: '225 kW on a Supercharger; Tesla claims up to 170 miles added in 15 minutes on some versions' },
      { term: 'Global sales ranking', detail: 'First worldwide on Focus2Move’s January–September 2026 count, up 8.3 per cent year on year — a nine-month tally rather than a final-year result' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Range that depends on the wheels',
        body: 'The 321-mile figure belongs to the rear-wheel-drive car on 18-inch Aperture wheels. Move up to the 19-inch Crossflow wheels that the Premium versions include and the rating changes for the same reason it does on any electric car: a bigger, heavier wheel with more grip costs range. Tesla rates the Premium all-wheel drive at 327 miles even with the larger wheels, and the Performance at 306. If range is your priority, the base rear-wheel-drive car is the efficient one.',
      },
      {
        heading: 'Key features explained',
        title: '225 kW charging, and what that number means',
        body: 'Peak charging power is 225 kW on a Supercharger, and Tesla quotes up to 170 miles added in 15 minutes on some versions. A peak is exactly that: you will not see 225 kW for the whole session, and a cold battery, a full battery or a shared charger will all pull it down. The practical point is that the car is fast enough on a road trip to make 200-mile legs easy, provided you plan around Tesla’s network rather than a random public charger.',
      },
      {
        heading: 'Key features explained',
        title: 'One screen where the dashboard used to be',
        body: 'There is no instrument cluster behind the wheel. Speed, navigation, climate, media and the gear selector all live on the landscape centre screen, with a second screen for rear passengers on the L Premium. Tesla’s own pages have quoted that centre display as both 15.4 inches and 16 inches at different points in 2026, so treat the exact size as unsettled and judge it in the car. The layout is the thing to try before you buy: it is fast and uncluttered, and it is also the only place the climate controls exist.',
      },
      {
        heading: 'Key features explained',
        title: 'Space: 74 cubic feet and a glass roof',
        body: 'With the rear seats folded, Tesla lists 74 cubic feet behind the first row, plus a front trunk under the bonnet. The roof is glass across both rows, which makes the cabin feel larger than its 63.8-inch height suggests and makes a sunshade worth having in a hot state. Width is 78 inches with the mirrors folded, so it fits a standard US garage bay but not a narrow one.',
      },
      {
        heading: 'Key features explained',
        title: 'Driver assistance is hardware-standard, software-paid',
        body: 'The cameras and compute for Autopilot come with the car; Full Self-Driving (Supervised) is a paid software option, as is Premium Connectivity after any included period. That split matters when you compare it with a petrol SUV whose adaptive cruise and lane centring are simply part of a trim. Budget for the software if you want the full feature set, and check what is currently included rather than assuming.',
      },
    ],
    deepDive: [
      {
        heading: 'What the Premium versions actually add',
        paragraphs: [
          'Tesla does not publish a full side-by-side equipment table on the pages used here, so this section sticks to what the configurator does show. The Premium versions include 19-inch Crossflow wheels and a microsuede-and-textile interior where the standard car lists 18-inch Aperture wheels and plain textile. The Premium all-wheel drive is rated at 327 miles, the highest figure in the range.',
          'What the Premium badge does not do is change the body, the seats or the number of doors. If you want the bigger wheels and the nicer cabin material, the Premium is the trim that has them; if you want the longest range per dollar and do not care about wheels, the standard rear-wheel-drive car is the cheaper way into the same shape.',
        ],
      },
      {
        heading: 'Charging at home, and what Tesla includes',
        paragraphs: [
          'Tesla includes a Mobile Connector, which it says adds up to 30 miles of range per hour; the Wall Connector is sold separately and Tesla quotes it at $535 to $635 depending on the version, installation not included. For most owners the home setup is the decision that matters more than the car’s peak charging rate, since a 30-mile-per-hour trickle overnight covers a normal commute comfortably.',
          'On the road, Tesla says its network has more than 80,000 Superchargers worldwide. That is the strongest argument for the car in the US: you do not have to research a charging app for every trip. Non-Tesla chargers work too, but the network is the reason the Model Y is easy to live with.',
          'Tesla lists a basic warranty of four years or 50,000 miles and eight years or 100,000 miles on the battery and drive unit. Read the current terms on tesla.com rather than relying on either figure: Tesla has changed them before.',
        ],
      },
      {
        heading: 'Which of the six configurations to order',
        paragraphs: [
          'Six configurations is more choice than Tesla used to offer, and the steps between them are not the same size. The rear-wheel-drive car at $39,990 is the range-and-value pick: 321 miles on 18-inch wheels, 6.8 seconds to 60 mph and the lowest price in the range. The all-wheel-drive car at $41,990 adds a second motor and takes that to 4.3 seconds for $2,000, which is the cheapest performance step Tesla sells on this car and the one to take if you drive in snow or want the extra traction.',
          'The Premium pair moves the equipment rather than the drivetrain: 19-inch Crossflow wheels and a microsuede-and-textile interior in place of the standard textile. The Premium rear-wheel drive is $45,990 and the Premium all-wheel drive $49,990, and the all-wheel-drive version carries the highest range rating in the range at 327 miles.',
          'The Performance at $57,990 is a different proposition: 306 miles of range, 3.3 seconds to 60 mph and a 155 mph top speed, which makes it the quickest and the least efficient car in the range. The L Premium at $61,990 is the only six-seater, on the longer wheelbase, and the most expensive.',
          'The short answer for most buyers is the base all-wheel drive, the Premium all-wheel drive if the wheels and interior matter, and the L Premium only if six seats are actually needed. The rear-wheel-drive Premium is the one configuration that is hard to justify on paper: it costs $4,000 more than the standard all-wheel-drive car while giving up the second motor, so it is a choice about wheels and interior material rather than about capability.',
        ],
      },
      {
        heading: 'Servicing a Model Y: what Tesla actually schedules',
        paragraphs: [
          'Tesla publishes no oil-change interval because there is no oil to change, but it does publish a service schedule, and it is shorter than most owners expect. Tesla’s Model Y service pages list three routine items: tyre rotation every 6,250 miles, or sooner if the tread-depth difference between tyres reaches 2/32 inch; a brake-fluid health check every four years, with replacement only if that check calls for it; and a cabin air filter every two years.',
          'The tyre item is the one that costs money. An electric SUV is heavy and puts its torque down immediately, so tyres wear faster than on a petrol car of the same size, and rotating them on schedule is what keeps a set lasting. Check the tread yourself between services rather than waiting for a warning.',
          'The brake item runs the other way. Regenerative braking does most of the slowing, so the friction brakes are used far less than on a petrol car and typically last much longer, which is why Tesla checks the fluid instead of replacing pads on a mileage schedule. The A/C desiccant bag is the other service item with a published figure — four years on heat-pump cars — and it is replaced as part of refrigerant service rather than scheduled by the owner.',
          'None of that makes a Model Y free to run. Tyres, cabin filters and the occasional brake fluid change are the whole routine bill, and they are cheaper than the oil changes, plugs and belts a petrol SUV of this size would need over the same miles. Keep the four-year brake check on the calendar even though the car will not remind you loudly.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Model Y suits',
      should: [
        'You can charge at home, at work or at a cheap public charger, so the car starts most weeks full.',
        'You want a quiet, quick family SUV and mostly drive short and medium distances.',
        'You need five seats and a lot of cargo space rather than a third row.',
        'You are happy with one screen and over-the-air updates changing how the car works.',
        'You want the lowest running costs in the class rather than the lowest purchase price.',
      ],
      skip: [
        'You cannot charge where you park — a hybrid SUV will be less hassle every week.',
        'You want physical climate buttons and a conventional instrument cluster.',
        'You need six seats at the base price: that layout is the L Premium only.',
        'You tow a heavy trailer regularly; check the hitch option and the rating for your exact configuration first.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Range figures that still lead most of the electric SUV class',
        '3.3-second 0–60 mph in the Performance, with a 155 mph top speed',
        '74 cubic feet of cargo and a front trunk as well',
        'The Supercharger network makes long trips simple',
        'Software updates keep adding features after purchase',
      ],
      cons: [
        'Prices exclude Destination and Order fees, so the listed figure is not the total',
        'No instrument cluster: nearly everything is on the centre touchscreen',
        'The six-seat layout costs a big step up to the L Premium',
        'Tesla publishes no battery capacity, so pack size cannot be compared on paper',
      ],
    },
    buyingTips: {
      heading: 'Before you order a Model Y',
      paragraphs: [
        'Settle the charging question first, because it decides whether an electric SUV is right for you at all. A home charger, a workplace charger or a reliable overnight option changes the ownership experience far more than the difference between 321 and 327 miles of range. If the answer is a public charger you have to queue for, buy something else.',
        'Then compare the standard all-wheel drive with the Premium all-wheel drive rather than comparing the cheapest car with the most expensive one. The jump from the base rear-wheel-drive Model Y to the Premium all-wheel drive is the biggest single step in the range, and it buys wheels, interior material, a second motor and the highest range figure — decide whether you want that or whether the base car’s 321 miles is enough.',
        'Finally, check Tesla’s inventory and the current fee disclosure on the day you order. Prices and included equipment have both moved during 2026, and a figure from a review or a video from earlier in the year is not a figure you can hold Tesla to.',
      ],
    },
    faqs: [
      {
        question: 'What is the range of the 2026 Tesla Model Y?',
        answer: 'Tesla quotes 321 miles for the rear-wheel-drive Model Y on 18-inch wheels, 327 miles for the Premium all-wheel drive and 306 miles for the Performance. Those are Tesla’s own EPA figures for the 2026 model year, and they change with wheel size and configuration.',
      },
      {
        question: 'How many seats does the Model Y have?',
        answer: 'Five in every configuration except the L Premium, which is a long-wheelbase six-seater. Tesla does not offer a seven-seat option on the 2026 US Model Y pages used here.',
      },
      {
        question: 'Does the Model Y come with a home charger?',
        answer: 'A Mobile Connector is included, and Tesla says it adds up to 30 miles of range per hour. The faster Wall Connector is sold separately, at $535 to $635 depending on the version, with installation extra.',
      },
      {
        question: 'How fast does the 2026 Model Y charge?',
        answer: 'Peak Supercharging is 225 kW, and Tesla claims up to 170 miles added in 15 minutes on some versions. The peak only applies in good conditions, so plan on less in cold weather or on a shared charger.',
      },
      {
        question: 'Is the Model Y all-wheel drive?',
        answer: 'Two of the six configurations are rear-wheel drive — the standard car and the Premium rear-wheel drive. The other four, including the Performance and the L Premium, are all-wheel drive with two motors.',
      },
      {
        question: 'What warranty does Tesla give on the Model Y?',
        answer: 'Tesla lists a basic warranty of four years or 50,000 miles and eight years or 100,000 miles on the battery and drive unit. Check the current terms on tesla.com before you order, because Tesla has adjusted them before.',
      },
      {
        question: 'What is the difference between the Model Y and the Model Y L Premium?',
        answer: 'The L Premium has a longer wheelbase and six seats instead of five, and it is the most expensive configuration at $61,990 before Tesla’s Destination and Order fees. Tesla’s own footnote puts it at $63,630 with those fees included.',
      },
      {
        question: 'How often does a Tesla Model Y need servicing?',
        answer: 'Tesla’s service schedule lists tyre rotation every 6,250 miles, a brake-fluid health check every four years and a cabin air filter every two years. There is no oil change. The A/C desiccant bag is replaced during refrigerant service, on a four-year figure for heat-pump cars.',
      },
      {
        question: 'Which Model Y configuration has the longest range?',
        answer: 'The Premium all-wheel drive, at 327 miles on Tesla’s EPA rating. The rear-wheel-drive car is rated 321 miles and the Performance 306, so the quickest version is also the shortest-legged one.',
      },
    ],
    links: [
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The petrol and hybrid alternative: same footprint, no charging, 40 mpg in hybrid form.',
      },
      {
        label: 'Toyota RAV4 spec sheet',
        href: '/quick-look/toyota-rav4-2026',
        description: 'Toyota’s hybrid and plug-in hybrid compact SUV, with up to 52 miles of electric range.',
      },
      {
        label: 'Hyundai Tucson spec sheet',
        href: '/quick-look/hyundai-tucson-2026',
        description: 'The hybrid compact SUV with a conventional automatic, if you are weighing electric against hybrid.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'toyota-corolla-2026': {
    productName: 'Toyota Corolla',
    heading: '2026 Toyota Corolla: grades, engines and buying guide',
    lead: 'The 2026 Toyota Corolla is a five-seat compact sedan sold in the US in six grades across two powertrains: a 169 hp 2.0-litre petrol engine and a 1.8-litre hybrid rated at 50 mpg combined in its most efficient form. It suits buyers who want a small sedan with low running costs and a full set of standard safety kit rather than power or a premium badge.',
    overview: [
      'Toyota splits the Corolla into six grades: LE, SE and XSE on the petrol side, and Hybrid LE, Hybrid SE and Hybrid XLE. All-wheel drive is not a separate grade — it is an option on the Hybrid LE and the Hybrid SE, and Toyota publishes its price as a distinct configuration on the Hybrid LE, which is why this page lists it as its own row.',
      'The petrol car is the quicker of the two, with 169 hp and 151 lb-ft from a 2.0-litre four-cylinder, and it returns 35 mpg combined in LE form. The hybrid makes 138 hp net and up to 50 mpg combined in the LE and XLE. Neither is fast; the difference between them is roughly 15 mpg and about $1,850 at the bottom of the range, where the Hybrid LE costs slightly more than the petrol LE.',
      'Toyota also made blind spot monitoring with rear cross-traffic alert standard across the range for 2026, which used to be a higher-grade feature. Everything else follows the usual Toyota ladder: wheels, screens and seat material step up as you climb.',
    ],
    priceSection: {
      heading: '2026 Corolla prices, grade by grade',
      paragraphs: [
        'Read on November 24, 2026, Toyota listed the petrol LE at $23,125, the SE at $25,565 and the XSE at $28,840. The hybrids run from $24,975 for the Hybrid LE and $26,375 for the Hybrid LE with all-wheel drive, through $27,415 for the Hybrid SE, to $29,340 for the Hybrid XLE.',
        'All of those are MSRPs before Toyota’s delivery, processing and handling charge, which toyota.com lists as $1,295 for the 2026 Corolla, and before tax and dealer fees. Toyota’s own launch release quoted lower figures — $400 less across the board — so the numbers above are the current ones on the grade selector, not the launch pricing.',
        'Toyota prices the two-tone paint and the all-wheel-drive option on top of the grade price, and the exact charge depends on the grade. Ask the dealer for the itemised build sheet rather than working from the headline number.',
      ],
    },
    keyFacts: [
      { term: 'Grades', detail: 'Six: LE, SE, XSE, Hybrid LE, Hybrid SE and Hybrid XLE, with all-wheel drive as an option on two hybrids' },
      { term: 'Petrol engine', detail: '2.0-litre four-cylinder, 169 hp and 151 lb-ft, front-wheel drive' },
      { term: 'Hybrid system', detail: '1.8-litre four-cylinder with Toyota’s hybrid system, 138 hp net combined' },
      { term: 'Best combined economy', detail: '50 mpg in the Hybrid LE and Hybrid XLE, on Toyota’s own estimates' },
      { term: 'Standard safety', detail: 'Toyota Safety Sense 3.0 and blind spot monitoring with rear cross-traffic alert on every grade' },
      { term: 'Global sales ranking', detail: 'Second worldwide on Focus2Move’s January–September 2026 count, down 3.5 per cent year on year — a nine-month tally, not a full-year result' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Two engines with very different priorities',
        body: 'The 2.0-litre petrol engine is the enthusiast’s choice only in relative terms: 169 hp moves a Corolla briskly enough, and the Dynamic-Shift CVT has a fixed-ratio first gear that makes standing starts feel more direct than a belt CVT. The hybrid makes 138 hp net, which is slower, and returns up to 50 mpg combined. Pick by annual mileage: at 12,000 miles a year the hybrid’s fuel saving is real but not dramatic, and it grows quickly if you drive more.',
      },
      {
        heading: 'Key features explained',
        title: 'All-wheel drive, hybrid only',
        body: 'The electronic all-wheel-drive system adds a rear motor that drives the back wheels when it detects slip. It is not a rock-crawling system and Toyota does not fit it to any petrol grade. It costs about $1,400 on the Hybrid LE, where Toyota publishes the price as a separate configuration, and it drops the combined rating from 50 to 48 mpg. If you live somewhere with real winters, that trade is usually worth it.',
      },
      {
        heading: 'Key features explained',
        title: 'Screens and instruments step up with the grade',
        body: 'The LE and SE get an 8-inch touchscreen and a 7-inch digital cluster. The XSE and Hybrid XLE move to a 10.5-inch touchscreen and a 12.3-inch digital cluster, which is the single most noticeable interior difference in the range. All grades carry wireless Apple CarPlay and Android Auto, so the screen size matters less than it used to for navigation — but it matters for the reversing camera and for the settings menus.',
      },
      {
        heading: 'Key features explained',
        title: 'Comfort kit arrives late in the range',
        body: 'Heated front seats with an eight-way power driver’s seat and SofTex upholstery arrive on the XSE and the Hybrid XLE; below that you get manual seats in fabric. The moonroof follows the same pattern — it is standard on the XSE and the Hybrid XLE and not offered on the LE. If heated seats matter to you, the SE is not the grade that has them, which is worth knowing before you compare a discounted SE with a Hybrid XLE.',
      },
      {
        heading: 'Key features explained',
        title: 'Safety kit is the same on every grade',
        body: 'Toyota Safety Sense 3.0 is standard across the range: pre-collision warning with pedestrian detection, adaptive cruise control, lane departure alert with steering assist, lane tracing and automatic high beams. Blind spot monitoring with rear cross-traffic alert joined the standard list for 2026 on every grade. It is unusual to get the full suite on the cheapest car in a range, and it is the strongest argument for the LE over a similarly priced rival.',
      },
    ],
    deepDive: [
      {
        heading: 'Corolla or Corolla Hybrid: the numbers side by side',
        paragraphs: [
          'These are Toyota’s own published figures for each grade, read on November 24, 2026. The comparison that matters is at the bottom of the range, where the LE and the Hybrid LE are closest in price and furthest apart in economy.',
        ],
        table: {
          head: ['Grade', 'Engine', 'Drive', 'Est. combined mpg', 'Wheels'],
          rows: [
            ['LE', '2.0L petrol, 169 hp', 'Front-wheel drive', '35', '16-inch steel'],
            ['SE', '2.0L petrol, 169 hp', 'Front-wheel drive', '34', '18-inch alloy'],
            ['XSE', '2.0L petrol, 169 hp', 'Front-wheel drive', '34', '18-inch alloy'],
            ['Hybrid LE', '1.8L hybrid, 138 hp net', 'Front-wheel drive', '50', '16-inch steel'],
            ['Hybrid LE AWD', '1.8L hybrid, 138 hp net', 'All-wheel drive', '48', '16-inch steel'],
            ['Hybrid SE', '1.8L hybrid, 138 hp net', 'Front-wheel drive', '47', '18-inch alloy'],
            ['Hybrid XLE', '1.8L hybrid, 138 hp net', 'Front-wheel drive', '50', '16-inch alloy'],
          ],
        },
      },
      {
        heading: 'What the SE and XSE add over the LE',
        paragraphs: [
          'The SE brings 18-inch alloys, a rear spoiler, sport seats with fabric inserts and drive modes, and it is the cheapest way into the two-tone paint, which pairs a body colour with a Midnight Black Metallic roof. The XSE adds the 10.5-inch screen, the 12.3-inch cluster, the moonroof, heated SofTex seats with an eight-way power driver’s seat and wireless charging.',
          'The hybrid side does not mirror that ladder exactly. The Hybrid SE has the sport trim and the bigger wheels but not the heated seats or the bigger screens, while the Hybrid XLE has the screens, the moonroof and the heated seats but keeps 16-inch alloys. If you want both the sport look and the comfort kit, no single grade gives you both.',
        ],
      },
      {
        heading: 'Grade by grade: what each step up actually buys',
        paragraphs: [
          'The petrol ladder is the simpler of the two. The LE at $23,125 is the value car and it is not a stripped one: 16-inch steel wheels, an 8-inch touchscreen, a 7-inch digital cluster, wireless Apple CarPlay and Android Auto, and the full Toyota Safety Sense 3.0 suite with blind spot monitoring. The SE at $25,565 is $2,440 more and the money goes on looks and feel rather than equipment: 18-inch alloys, a rear spoiler, sport seats with fabric inserts, drive modes and the option of the two-tone roof. The XSE at $28,840 is $3,275 above the SE and is the first grade with the comfort kit — the 10.5-inch screen, the 12.3-inch cluster, the moonroof, heated SofTex seats with an eight-way power driver’s seat and wireless charging.',
          'The hybrid ladder follows the same order but the value sits differently. The Hybrid LE is $24,975, which is $1,850 more than the petrol LE, and it gives up the big wheels and the sport trim to keep the 50 mpg rating and the 16-inch steel wheels. The Hybrid SE at $27,415 adds the sport trim and 18-inch alloys but loses three mpg combined, down to 47. The Hybrid XLE at $29,340 is the hybrid with the 10.5-inch screen, the moonroof and the heated seats, and it keeps the 50 mpg figure because it stays on 16-inch alloys.',
          'That is the single most useful thing to understand about this range: the equipment ladder and the economy ladder pull in opposite directions. Every step up in wheel size costs fuel economy, and the grade that keeps the best mpg is not the cheapest one — it is the Hybrid XLE, which pairs the small wheels with the comfort equipment.',
          'All-wheel drive sits outside that ladder. Toyota offers it on the Hybrid LE at $26,375 and on the Hybrid SE at $28,815, which is $1,400 above the front-wheel-drive version of each. It is not offered on the Hybrid XLE, so the grade with the best economy cannot be ordered with the winter drivetrain, and that is the one real gap in the line-up.',
        ],
      },
      {
        heading: 'Living with a Corolla: warranty, servicing and the fuel tank',
        paragraphs: [
          'Toyota’s warranty terms are the same across the range and worth knowing before you compare a Corolla with a rival’s longer offer. The basic warranty runs 36 months or 36,000 miles, the powertrain 60 months or 60,000 miles, and rust-through coverage 60 months with no mileage limit. The hybrid side is the part that matters here: the hybrid battery is covered for 10 years or 150,000 miles, and the hybrid components for 8 years or 100,000 miles. Both are transferable, which helps resale.',
          'ToyotaCare adds two years or 25,000 miles of factory-scheduled maintenance on a 2026 model year car, plus roadside assistance for two years with no mileage limit. That covers the scheduled visits of the first two years rather than the whole ownership, so budget for servicing from year three onward.',
          'The service interval Toyota publishes is every 5,000 miles or six months, whichever comes first, and that is an inspection visit rather than an oil change every time. Toyota’s own guidance puts the oil change for 0W-20 synthetic oil at 10,000 miles or 12 months in normal use, and at 5,000 miles or six months under the special operating conditions listed in the owner’s manual. Follow the shorter figure if most of your driving is short urban trips, which is exactly the pattern a Corolla is often bought for.',
          'The hybrid’s tank is 11.3 gallons, and at the 50 mpg combined rating that works out to roughly 565 miles between fills on paper — a figure that assumes the rated economy and a full tank, so treat it as arithmetic rather than a promise. What it does show is that the hybrid turns a small tank into a long interval between petrol stations, which is the practical benefit of the economy figure.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Corolla suits',
      should: [
        'You want a small sedan with the lowest running costs in its class and a long ownership horizon.',
        'You drive enough miles that 50 mpg in the Hybrid LE pays back the price difference quickly.',
        'You want the full safety suite on the cheapest grade rather than as an option pack.',
        'You need all-wheel drive for winter but do not want an SUV.',
        'You are buying a first car or a commuter and value predictable costs over power.',
      ],
      skip: [
        'You want quick acceleration: the petrol car is adequate and the hybrid is not quick.',
        'You regularly carry tall adults in the back or need a large boot — an SUV suits better.',
        'You want heated seats and a moonroof without paying for the top two grades.',
        'You want all-wheel drive with the petrol engine: Toyota does not offer that combination.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Up to 50 mpg combined from the hybrid without plugging in',
        'Full Toyota Safety Sense 3.0 and blind spot monitoring on every grade',
        'Six grades with clear steps between them',
        'All-wheel drive available on two hybrid grades',
        'Cheapest grade is genuinely well equipped',
      ],
      cons: [
        'All-wheel drive is hybrid-only, and the Hybrid XLE is front-wheel drive only',
        'Heated seats and the moonroof sit at the top of the range',
        'The hybrid is slower than the petrol car',
        'The two-tone roof is limited to the SE and XSE',
      ],
    },
    buyingTips: {
      heading: 'Choosing between the six grades',
      paragraphs: [
        'Start with the powertrain, not the trim. Work out your annual mileage, then compare the Hybrid LE with the petrol LE on total cost over the years you plan to keep the car. The hybrid wins on fuel and loses on purchase price; the more you drive, the sooner it wins outright.',
        'Then decide whether you need all-wheel drive. If you do, the Hybrid LE AWD is the value pick because it keeps the 16-inch wheels, the 48 mpg rating and the lowest hybrid price. The Hybrid SE AWD is $28,815 on Toyota’s own comparison summary, which is $1,400 above the front-wheel-drive SE, and it is the only way to get the sport trim and the winter drivetrain together.',
        'If comfort matters more than looks, the Hybrid XLE is the grade with heated seats, the moonroof and the bigger screens. If looks matter more, the SE or XSE gives you the 18-inch wheels and the two-tone option. No grade gives you both, which is the single most useful thing to know before you sit in one.',
      ],
    },
    faqs: [
      {
        question: 'How many grades does the 2026 Corolla come in?',
        answer: 'Six: LE, SE, XSE, Hybrid LE, Hybrid SE and Hybrid XLE. Toyota also sells all-wheel drive as an option on the Hybrid LE and the Hybrid SE rather than as a separate grade.',
      },
      {
        question: 'Which 2026 Corolla gets the best fuel economy?',
        answer: 'The Hybrid LE and the Hybrid XLE, both rated at 53 mpg city, 46 highway and 50 combined on Toyota’s estimates. The all-wheel-drive Hybrid LE drops to 48 combined, and the Hybrid SE to 47.',
      },
      {
        question: 'Does the Corolla have all-wheel drive?',
        answer: 'Yes, but only on the hybrid: Toyota offers electronic all-wheel drive on the Hybrid LE and the Hybrid SE. No petrol grade offers it, and the Hybrid XLE is front-wheel drive only.',
      },
      {
        question: 'What is the difference between the Corolla LE and SE?',
        answer: 'The SE adds 18-inch alloy wheels instead of 16-inch steel, a rear spoiler, sport seats with fabric inserts, drive modes and the option of two-tone paint. Both use the same 169 hp 2.0-litre engine and front-wheel drive.',
      },
      {
        question: 'Does the 2026 Corolla have a moonroof?',
        answer: 'A moonroof is standard on the XSE and the Hybrid XLE. Toyota does not offer one on the LE, and the SE does not list it as standard either.',
      },
      {
        question: 'Is blind spot monitoring standard on the Corolla?',
        answer: 'Yes. Toyota made blind spot monitoring with rear cross-traffic alert standard on every 2026 Corolla grade, alongside Toyota Safety Sense 3.0.',
      },
      {
        question: 'How much cargo space does the Corolla have?',
        answer: 'Toyota does not publish a boot volume for the 2026 Corolla on the pages used here, so this page does not quote one. The rear seat splits 60/40, and the boot is a conventional sedan shape rather than a hatchback.',
      },
      {
        question: 'What warranty does the 2026 Corolla come with?',
        answer: 'Toyota’s basic warranty is 36 months or 36,000 miles and the powertrain warranty 60 months or 60,000 miles, with rust-through coverage for 60 months and no mileage limit. On the hybrid, the battery is covered for 10 years or 150,000 miles and the hybrid components for 8 years or 100,000 miles.',
      },
      {
        question: 'How often does a Corolla need servicing?',
        answer: 'Toyota recommends a service visit every 5,000 miles or six months, whichever comes first. Toyota’s guidance for 0W-20 synthetic oil is a change at 10,000 miles or 12 months in normal use, and at 5,000 miles or six months under severe conditions. ToyotaCare covers two years or 25,000 miles of scheduled maintenance on a 2026 car.',
      },
    ],
    links: [
      {
        label: 'Toyota RAV4 spec sheet',
        href: '/quick-look/toyota-rav4-2026',
        description: 'The same company’s compact SUV, hybrid-only for 2026, if you need more space than a sedan.',
      },
      {
        label: 'Tesla Model Y spec sheet',
        href: '/quick-look/tesla-model-y-2026',
        description: 'What the jump to electric looks like: range, charging and the six configurations Tesla sells.',
      },
      {
        label: 'Toyota Camry spec sheet',
        href: '/quick-look/toyota-camry-2026',
        description: 'The next sedan up in the same family, hybrid-only and rated up to 51 mpg combined.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'ford-f-150-2026': {
    productName: 'Ford F-150',
    heading: '2026 Ford F-150: trims, engines and buying guide',
    lead: 'The 2026 Ford F-150 is a full-size pickup sold in the US in eight trims, from the work-grade XL to the 450 hp Raptor, with four mainstream engines, a full hybrid option and rear- or four-wheel drive. It suits buyers who need a real bed and a real towing figure rather than an SUV that looks like a truck.',
    overview: [
      'Ford builds the F-150 in eight trims for 2026: XL, STX, XLT, Lariat, Tremor, King Ranch, Platinum and Raptor. The first three are the working trucks with the 2.7-litre EcoBoost V6, the next four step up to the 3.5-litre EcoBoost V6 and much more equipment, and the Raptor gets a high-output version of that engine with long-travel suspension and a 4x4-only drivetrain.',
      'Two engines carry most of the range and one carries the bragging rights. The 2.7-litre V6 makes 325 hp and 400 lb-ft; the 3.5-litre V6 makes 400 hp and 500 lb-ft and is the engine behind Ford’s 13,500 lb maximum towing claim; the 5.0-litre V8 makes 400 hp and 410 lb-ft and is the one to order if you want eight cylinders. The 3.5-litre PowerBoost hybrid makes 430 hp and doubles as a generator through Pro Power Onboard.',
      'This page quotes Ford’s own figures, read on November 24, 2026, from ford.com and Ford’s technical specification sheet. It is a spec sheet, not a road test: nothing here was measured by us.',
    ],
    priceSection: {
      heading: '2026 F-150 prices by trim',
      paragraphs: [
        'Ford’s published starting MSRPs on November 24, 2026 run from $39,585 for the XL, through $41,855 for the STX and $44,695 for the XLT, to $59,560 for the Lariat, $64,915 for the Tremor, $65,825 for the King Ranch, $68,800 for the Platinum and $79,005 for the Raptor.',
        'All of those exclude destination and delivery, which ford.com lists as $2,795 for the 2026 F-150, as well as taxes, dealer fees and any extra-cost paint. On the XL that means roughly $42,380 before options, and the gap is the same $2,795 on every trim above it.',
        'Options move these numbers a long way. Packages such as FX4 Off-Road, Tow/Haul, the bed utility package, BlueCruise hardware and the various appearance packages are all priced on top of the trim, and the PowerBoost hybrid, the 5.0-litre V8 and four-wheel drive each carry their own charge on the trims where they are optional.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Eight: XL, STX, XLT, Lariat, Tremor, King Ranch, Platinum and Raptor' },
      { term: 'Engines', detail: '2.7-litre EcoBoost V6, 3.5-litre EcoBoost V6, 5.0-litre V8 and 3.5-litre PowerBoost hybrid, plus the Raptor’s high-output V6' },
      { term: 'Maximum towing', detail: '13,500 lb with the 3.5-litre EcoBoost V6, per Ford' },
      { term: 'Maximum payload', detail: '2,440 lb with the 3.5-litre EcoBoost V6, per Ford' },
      { term: 'Generator', detail: 'Pro Power Onboard at 2.0 kW, 2.4 kW or 7.2 kW depending on configuration' },
      { term: 'Global sales ranking', detail: 'Third worldwide on Focus2Move’s January–September 2026 count, down 4.9 per cent year on year — a nine-month tally that covers the whole F-Series line, not the F-150 alone' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Four engines, and who each one is for',
        body: 'The 2.7-litre EcoBoost V6 is the sensible one: 325 hp, 400 lb-ft and the standard engine on the XL, STX and XLT. The 3.5-litre EcoBoost V6 adds 75 hp and 100 lb-ft and unlocks Ford’s highest towing rating, which is why it is standard from the Lariat up. The 5.0-litre V8 is the one to choose for the noise and the simpler layout, and Ford offers it as an option as low as the XL. The PowerBoost hybrid sits above all three on power and is the only one that can run power tools from the bed.',
      },
      {
        heading: 'Key features explained',
        title: 'The hybrid doubles as a generator',
        body: 'Pro Power Onboard turns the truck into a mobile power supply, with 2.0 kW, 2.4 kW or 7.2 kW depending on the configuration. The 7.2 kW version is enough to run a job site or a house during an outage, which is the argument for the PowerBoost hybrid that has nothing to do with fuel economy. Ford does not offer the hybrid on the Tremor or the Raptor, so the off-road trims give that up.',
      },
      {
        heading: 'Key features explained',
        title: 'Towing and payload are not the same number',
        body: 'Ford’s headline figures are 13,500 lb of maximum towing and 2,440 lb of maximum payload, both with the 3.5-litre EcoBoost V6. They are maxima for the lightest, best-configured truck, not for the one you will actually buy: a heavy trim, four-wheel drive, a longer cab and options all eat into both. Work out the trailer weight and the tongue weight first, then look up the rating for the exact configuration rather than the range headline.',
      },
      {
        heading: 'Key features explained',
        title: 'Screens, BlueCruise and the office on wheels',
        body: 'Higher trims carry a 12-inch centre touchscreen and a 12-inch digital cluster running SYNC 4 with wireless Apple CarPlay and Android Auto. BlueCruise hands-on-the-wheel-free highway driving is standard for a period on the Lariat and above and available further down the range, with subscription pricing published separately. A mobile office package, a twin-panel moonroof, a head-up display and a tailgate work surface round out the options list on the upper trims.',
      },
      {
        heading: 'Key features explained',
        title: 'The trim ladder, from XL to Raptor',
        body: 'The XL is a vinyl-floored work truck with cloth seats and a urethane wheel. The STX adds sport cloth and 20-inch wheels. The XLT is the volume trim, with chrome or black appearance packages. The Lariat brings leather, heated and ventilated seats and the big screens. The Tremor is the off-road trim, four-wheel drive only, with skid plates and orange stitching. The King Ranch and Platinum are the luxury pair, with Del Rio and multicontour leather. The Raptor is a different animal: high-output V6, long-travel suspension and a 4x4-only drivetrain.',
      },
    ],
    deepDive: [
      {
        heading: 'What each trim gets as its standard engine',
        paragraphs: [
          'Ford’s own model pages and order guide give this split. It is the fastest way to work out which truck you are actually pricing, because the engine drives both the towing figure and the fuel bill.',
        ],
        table: {
          head: ['Trim', 'Standard engine', 'Drive', 'Position in the range'],
          rows: [
            ['XL', '2.7L EcoBoost V6, 325 hp', '4x2 or 4x4', 'Work truck'],
            ['STX', '2.7L EcoBoost V6, 325 hp', '4x2 or 4x4', 'Sport appearance'],
            ['XLT', '2.7L EcoBoost V6, 325 hp', '4x2 or 4x4', 'Volume trim'],
            ['Lariat', '3.5L EcoBoost V6, 400 hp', '4x2 or 4x4', 'Leather and screens'],
            ['Tremor', '3.5L EcoBoost V6, 400 hp', '4x4 only', 'Off-road'],
            ['King Ranch', '3.5L EcoBoost V6, 400 hp', '4x2 or 4x4', 'Western luxury'],
            ['Platinum', '3.5L EcoBoost V6, 400 hp', '4x2 or 4x4', 'Range-topping luxury'],
            ['Raptor', '3.5L high-output EcoBoost V6, 450 hp', '4x4 only', 'Performance off-road'],
          ],
        },
      },
      {
        heading: 'Four-wheel drive or 4x2, and when it matters',
        paragraphs: [
          'Ford offers 4x2 on the XL, STX, XLT, Lariat, King Ranch and Platinum, and it added 4x2 to the Lariat, King Ranch and Platinum for 2026 with the 5.5-foot box. The Tremor and the Raptor are four-wheel drive only. If you tow on tarmac and live somewhere without snow, 4x2 buys payload and fuel; if you leave the road at all, four-wheel drive is the option you will not regret.',
          'The transfer cases differ too: electronic shift-on-the-fly on the XL, STX and XLT, and a torque-on-demand two-speed unit on the Lariat and above. That is a comfort and traction difference rather than a capability one, but it is part of why the upper trims feel different to drive.',
        ],
      },
      {
        heading: 'Trim by trim: where each F-150 sits',
        paragraphs: [
          'The XL at $39,585 is a working truck and is priced like one: the 2.7-litre EcoBoost V6, a vinyl floor, cloth seats and a urethane steering wheel. It is also the trim where the options list does the most work, because four-wheel drive, the 5.0-litre V8 and the tow packages can all be added to it. If you want a truck for a job rather than a driveway, this is the one that leaves money for the equipment that does the job.',
          'The STX at $41,855 is a $2,270 step that buys sport cloth and 20-inch wheels — an appearance package rather than a capability one. The XLT at $44,695 is the volume trim and the one most private buyers end up in: it keeps the 2.7-litre V6 and adds chrome or black appearance packages, and it is still available as 4x2 or 4x4.',
          'The Lariat at $59,560 is where the truck changes character. It brings leather, heated and ventilated front seats, the 12-inch centre screen and the 12-inch digital cluster, and it makes the 3.5-litre EcoBoost V6 the standard engine — the one behind Ford’s 13,500 lb towing claim. If you tow regularly and want the comfort kit, this is the trim to price first.',
          'Above it the ladder splits by purpose rather than by price. The Tremor at $64,915 is four-wheel drive only, with skid plates, off-road suspension and orange stitching, and it cannot be ordered with the hybrid. The King Ranch at $65,825 and the Platinum at $68,800 are the luxury pair, with distinct leather and trim treatments; all three of the Lariat, King Ranch and Platinum gained a 4x2 option with the 5.5-foot box for 2026. The Raptor at $79,005 is the outlier: the high-output V6, long-travel suspension and a 4x4-only drivetrain, priced against performance trucks rather than work trucks.',
        ],
      },
      {
        heading: 'Warranty, servicing and the fuel tank',
        paragraphs: [
          'Ford’s warranty on the 2026 F-150 runs 3 years or 36,000 miles bumper to bumper and 5 years or 60,000 miles on the powertrain. Hybrid-specific components are covered for 8 years or 100,000 miles, which only matters if you order the PowerBoost, and both corrosion perforation and the aluminium body panels are covered for 5 years with no mileage limit. Roadside assistance lasts 5 years or 60,000 miles and includes towing, a flat-tyre change, a jump start, fuel delivery and lockout help, which matters if you tow far from home.',
          'Servicing is where Ford differs from Toyota and Honda. Ford does not publish a fixed oil-change mileage for the F-150; it uses the Intelligent Oil-Life Monitor, which counts engine starts, idling, temperature and load, and asks for a change when the oil’s calculated life falls to about five per cent. Ford’s general published guidance for its vehicles is 7,500 miles or six months, but the monitor is the authority for this truck, and a truck that idles a lot or tows will ask sooner than one that cruises. Take the itemised schedule for everything else from the owner’s manual for the exact model year.',
          'The fuel tank depends on the configuration. Ford lists 23 gallons for the 122.5-inch wheelbase Regular Cab and 36 gallons for the other 2.7-litre and 5.0-litre trucks, with the 3.5-litre EcoBoost also at 36. The PowerBoost hybrid is the exception at 30.6 gallons. That matters more than it sounds for a towing truck: a 36-gallon tank is what makes long legs between fuel stops possible with a trailer behind, and the hybrid’s smaller tank is one of the quiet trade-offs of choosing the generator-equipped version.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 F-150 suits',
      should: [
        'You need a bed and a towing figure, not an SUV with a hatch.',
        'You tow a trailer, a boat or plant regularly and want a published rating to work from.',
        'You want a mobile power supply — the Pro Power Onboard hybrid is the reason to pick this truck.',
        'You drive long distances and want the quieter, roomier cab of a full-size truck.',
        'You want the Raptor’s off-road hardware with a factory warranty behind it.',
      ],
      skip: [
        'You mostly drive in a city and park in garages: a full-size truck is a nuisance there.',
        'You want 40 mpg. Even the PowerBoost hybrid is a truck, and Ford does not quote a car-like figure for it.',
        'You want the off-road trims and the hybrid together: Ford does not build that combination.',
        'You need the 5.0-litre V8 in a King Ranch or Platinum — it is not offered on either.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        '13,500 lb maximum towing and 2,440 lb maximum payload, per Ford',
        'Four engine choices plus a full hybrid that can power a job site',
        'Eight trims from a basic work truck to the Raptor',
        '12-inch screens and BlueCruise available on the upper trims',
        '4x2 is available across most of the range, not just the bottom',
      ],
      cons: [
        'Ford’s own documents disagree on the PowerBoost hybrid’s torque figure',
        'The Raptor’s page header has quoted the XL’s price on ford.com, so check the body text',
        'Destination adds $2,795 to every trim',
        'The off-road trims are four-wheel drive only and cannot be ordered with the hybrid',
      ],
    },
    buyingTips: {
      heading: 'Specifying an F-150 without overpaying',
      paragraphs: [
        'Start from the trailer and the payload, not the trim. Ford publishes maxima for the whole range; the rating for the truck you configure will be lower, and it is printed on the door jamb sticker when the truck is built. Decide the trailer weight, the tongue weight and the people and cargo you carry, then choose the engine and the axle ratio that meet it.',
        'Then decide whether you want the hybrid for the generator or the V8 for the noise. Those two are the only engines whose appeal is not purely about capability, and they pull in opposite directions on the options list. If neither matters, the 2.7-litre V6 on an XLT is the value configuration and the 3.5-litre V6 on a Lariat is the towing one.',
        'Finally, price the packages rather than the trim name. FX4, Tow/Haul, the bed utility package, the tailgate and BlueCruise all change what the truck does, and several of them are cheaper to order on a lower trim than to buy as part of a higher one.',
      ],
    },
    faqs: [
      {
        question: 'How many trims does the 2026 F-150 come in?',
        answer: 'Eight: XL, STX, XLT, Lariat, Tremor, King Ranch, Platinum and Raptor. Ford lists the Lobo and Platinum Plus as packages rather than trims.',
      },
      {
        question: 'What is the towing capacity of the 2026 F-150?',
        answer: 'Ford’s maximum is 13,500 lb with the 3.5-litre EcoBoost V6, and maximum payload is 2,440 lb with the same engine. Those are range maxima; the rating for a specific truck depends on its cab, box, drivetrain, axle ratio and options, so check the door jamb sticker on the truck you buy.',
      },
      {
        question: 'Does the F-150 still offer a V8?',
        answer: 'Yes. The 5.0-litre V8 makes 400 hp and 410 lb-ft and is optional on the XL, STX, XLT, Lariat and Tremor. Ford does not offer it on the King Ranch or the Platinum.',
      },
      {
        question: 'Is the F-150 hybrid a plug-in?',
        answer: 'No. The 3.5-litre PowerBoost is a full hybrid that charges itself; you do not plug it in. Its party trick is Pro Power Onboard, which can supply up to 7.2 kW to tools or a house.',
      },
      {
        question: 'Which F-150 trims are four-wheel drive only?',
        answer: 'The Tremor and the Raptor. Every other trim can be ordered as 4x2 or 4x4, and Ford added 4x2 to the Lariat, King Ranch and Platinum for 2026.',
      },
      {
        question: 'Does the 2026 F-150 have a 12-inch screen?',
        answer: 'Higher trims get a 12-inch centre touchscreen and a 12-inch digital cluster. Ford lists SYNC 4 with wireless Apple CarPlay and Android Auto across the range, and BlueCruise is available on several trims.',
      },
      {
        question: 'What colours does the 2026 F-150 come in?',
        answer: 'Ford lists ten paints for the 2026 truck, including Agate Black Metallic, Avalanche, Marsh Gray and Ruby Red Metallic Tinted Clearcoat. Availability varies by trim — the XL, for example, does not offer Ruby Red or Star White.',
      },
      {
        question: 'What warranty does the 2026 F-150 come with?',
        answer: 'Ford covers the F-150 for 3 years or 36,000 miles bumper to bumper and 5 years or 60,000 miles on the powertrain, with hybrid components covered for 8 years or 100,000 miles. Corrosion perforation and the aluminium body panels are covered for 5 years with no mileage limit, and roadside assistance runs 5 years or 60,000 miles.',
      },
      {
        question: 'How often does an F-150 need an oil change?',
        answer: 'Ford does not publish a fixed interval for the F-150. The truck’s Intelligent Oil-Life Monitor calculates oil life from use and asks for a change when it reaches about five per cent; Ford’s general guidance across its vehicles is 7,500 miles or six months. Heavy idling and towing shorten the interval.',
      },
      {
        question: 'How big is the F-150 fuel tank?',
        answer: 'Ford lists 23 gallons for the 122.5-inch wheelbase Regular Cab and 36 gallons for other 2.7-litre and 5.0-litre trucks and for the 3.5-litre EcoBoost. The 3.5-litre PowerBoost hybrid uses a 30.6-gallon tank.',
      },
    ],
    links: [
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'If you need space and all-wheel drive but the bed is not actually needed.',
      },
      {
        label: 'Toyota RAV4 spec sheet',
        href: '/quick-look/toyota-rav4-2026',
        description: 'A compact hybrid SUV for the days the truck stays at home.',
      },
      {
        label: 'Chevrolet Silverado 1500 spec sheet',
        href: '/quick-look/chevrolet-silverado-1500-2026',
        description: 'The direct rival: nine trims, four engines and up to 13,300 lb of trailering.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'toyota-rav4-2026': {
    productName: 'Toyota RAV4',
    heading: '2026 Toyota RAV4: hybrid and plug-in grades explained',
    lead: 'The 2026 Toyota RAV4 is a five-seat compact SUV sold in the US only as a hybrid or a plug-in hybrid, in ten grades from the front-wheel-drive Hybrid LE to the 324 hp GR SPORT. It suits buyers who want the space and ride height of an SUV with hybrid fuel economy, and who may be ready to plug in.',
    overview: [
      'This is the new-generation RAV4, and the biggest change is that Toyota dropped the petrol-only version: every 2026 grade is a hybrid or a plug-in hybrid. The hybrid uses a 2.5-litre four-cylinder with two motor-generators and makes 226 hp with front-wheel drive or 236 hp with all-wheel drive. The plug-in adds a more powerful rear motor and a bigger battery, and makes 324 hp with all-wheel drive as standard.',
      'There are ten grades in total. Six are hybrids: LE, SE, XLE Premium, Woodland, XSE and Limited. Four are plug-in hybrids: SE, Woodland, XSE and GR SPORT. Toyota dropped the plain XLE grade for 2026, which is why the ladder jumps from SE to XLE Premium.',
      'The figures that matter vary a lot by grade. A front-wheel-drive hybrid LE is rated at 43 mpg combined; a Woodland drops to 38 because of its all-terrain tyres and taller suspension; a plug-in SE can cover 52 miles on electricity alone before the engine starts. This page sets out which grade gives you which, from Toyota’s own published numbers.',
    ],
    priceSection: {
      heading: '2026 RAV4 prices, hybrid and plug-in',
      paragraphs: [
        'Toyota’s published starting MSRPs on November 24, 2026 begin at $31,900 for the front-wheel-drive hybrid LE and $33,300 for the all-wheel-drive LE. The hybrid SE is $34,700, the XLE Premium $36,100 with front-wheel drive or $37,500 with all-wheel drive, the Woodland $39,900, the XSE $41,300 and the Limited $43,300. The plug-in range starts at $41,500 for the SE, then $45,300 for the Woodland, $47,200 for the XSE and $48,500 for the GR SPORT.',
        'Those figures exclude Toyota’s delivery, processing and handling charge, which toyota.com lists as $1,595 for the RAV4 family, as well as taxes and dealer fees. They also exclude packages: on the XLE Premium, Toyota lists a panoramic moonroof package, a weather package and a driver assist package, each priced separately.',
        'The plug-in grades qualify for the federal clean vehicle credit only if they meet the current rules on final assembly and battery sourcing, and those rules change. Check the current position before you count a credit into the budget.',
      ],
    },
    keyFacts: [
      { term: 'Grades', detail: 'Ten: six hybrids (LE, SE, XLE Premium, Woodland, XSE, Limited) and four plug-in hybrids (SE, Woodland, XSE, GR SPORT)' },
      { term: 'Hybrid output', detail: '226 hp with front-wheel drive, 236 hp with all-wheel drive' },
      { term: 'Plug-in output', detail: '324 hp with all-wheel drive, 0–60 mph in 5.4 seconds' },
      { term: 'Electric range', detail: 'Up to 52 miles in the plug-in SE, 48 in the GR SPORT' },
      { term: 'Best combined economy', detail: '43 mpg in the front-wheel-drive hybrid, per Toyota' },
      { term: 'Global sales ranking', detail: 'Fourth worldwide on Focus2Move’s January–September 2026 count, down 22.2 per cent year on year — a nine-month tally that spans the model changeover' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'The hybrid system, and why all-wheel drive adds power',
        body: 'Toyota’s hybrid uses a 2.5-litre engine, two motor-generators and a small battery under the rear seat. With front-wheel drive it makes 226 hp; adding the rear motor for all-wheel drive takes it to 236 hp and gives the back wheels their own drive, with no propshaft. That is why the all-wheel-drive hybrid is both more powerful and slightly thirstier: 42 mpg combined against 43 for the front-drive LE.',
      },
      {
        heading: 'Key features explained',
        title: 'The plug-in grades and their two charging speeds',
        body: 'The plug-in SE and GR SPORT use a 7 kW onboard charger on a J1772 connector, while the XSE and Woodland get an 11 kW charger with CCS1 and DC fast charging, which Toyota says takes the battery from 10 to 80 per cent in around 30 minutes. That is the single biggest practical difference inside the plug-in range: if you want fast charging on a road trip, you need the XSE or the Woodland.',
      },
      {
        heading: 'Key features explained',
        title: 'Woodland: the off-road grade',
        body: 'The Woodland — available as a hybrid and as a plug-in — is the one that leaves the tarmac. Toyota gives it standard all-wheel drive, 18-inch wheels with all-terrain tyres, 8.5 inches of ground clearance against 8.1 for the rest, Multi-Terrain Select, a 3D Multi-Terrain Monitor and a 2-inch tow hitch receiver rated to 3,500 lb. It costs fuel economy: 38 mpg combined in hybrid form against 43 for the front-drive LE.',
      },
      {
        heading: 'Key features explained',
        title: 'GR SPORT: the fast one',
        body: 'The GR SPORT is plug-in only and sits at the top of the range. Toyota gives it 20-inch wheels with summer tyres, GR-tuned suspension and steering, extra bracing, a front lip and a rear wing, and red GR brake calipers. All-electric range drops to 48 miles and the petrol-only combined figure to 37 mpg, because bigger wheels and stickier tyres cost both. It is the RAV4 for someone who wants the hybrid system for its torque rather than its economy.',
      },
      {
        heading: 'Key features explained',
        title: 'What every grade gets',
        body: 'The standard equipment list is unusually long for this class: a 12.3-inch digital instrument cluster, a 10.5-inch multimedia screen with wireless Apple CarPlay and Android Auto, Toyota Safety Sense 4.0, blind spot monitoring with rear cross-traffic alert and safe exit alert, eight airbags and a dash camera. The 12.9-inch screen, the nine-speaker JBL audio and the panoramic glass roof are reserved for the Limited.',
      },
    ],
    deepDive: [
      {
        heading: 'Hybrid or plug-in: the numbers side by side',
        paragraphs: [
          'Both are Toyota’s own published figures. The plug-in costs roughly $7,000 to $8,000 more than a comparable hybrid grade, and the question is whether 48 to 52 miles of electric range covers your week.',
        ],
        table: {
          head: ['Version', 'System output', 'Drive', 'Electric range', 'Combined economy'],
          rows: [
            ['Hybrid LE, SE, XLE Premium (front-wheel drive)', '226 hp', 'Front-wheel drive', 'None', '43 mpg'],
            ['Hybrid LE, SE (all-wheel drive)', '236 hp', 'All-wheel drive', 'None', '42 mpg'],
            ['Hybrid XLE Premium (all-wheel drive)', '236 hp', 'All-wheel drive', 'None', '41 mpg'],
            ['Hybrid Woodland', '236 hp', 'All-wheel drive', 'None', '38 mpg'],
            ['Hybrid XSE, Limited', '236 hp', 'All-wheel drive', 'None', '42 mpg'],
            ['Plug-in SE, XSE', '324 hp', 'All-wheel drive', '52 miles', '40 mpg'],
            ['Plug-in Woodland', '324 hp', 'All-wheel drive', '49 miles', '38 mpg'],
            ['GR SPORT', '324 hp', 'All-wheel drive', '48 miles', '37 mpg'],
          ],
        },
      },
      {
        heading: 'Which RAV4 grade to actually order',
        paragraphs: [
          'For most buyers the front-wheel-drive hybrid LE is the value pick: 43 mpg, the full safety suite, the 12.3-inch cluster and a 10.5-inch screen, with the lowest starting price in the range. Add all-wheel drive if you need it for $1,400.',
          'The XLE Premium is the comfort step, with 18-inch wheels, a power liftgate, heated SofTex seats, a power driver’s seat and a wireless charger. The Limited is the only way to get the panoramic roof, the 12.9-inch screen and the JBL audio. If you can charge at home and your daily drive is under 40 miles, the plug-in SE is the one that turns most of your driving electric for the smallest premium.',
        ],
      },
      {
        heading: 'What each hybrid grade adds, and who it suits',
        paragraphs: [
          'The SE at $34,700 is $2,800 above the front-wheel-drive LE and the money buys the sport trim rather than equipment. It keeps the 10.5-inch multimedia screen and the 12.3-inch digital cluster that every grade gets, adds 18-inch wheels where the LE rides on 16-inch steel, and it is rated the same 43 mpg combined, because Toyota’s front-wheel-drive hybrid rating covers the LE, SE and XLE Premium alike. Toyota does not publish an all-wheel-drive price for the SE on the pages used here, so an all-wheel-drive SE has to be priced by a dealer.',
          'The XLE Premium at $36,100, or $37,500 with all-wheel drive, is where the range’s value sits: $4,200 above the equivalent LE and the cheapest way to get the comfort equipment — the power liftgate, heated SofTex seats with an eight-way power driver’s seat and the wireless charger — with 43 mpg combined front-drive or 41 with all-wheel drive. Against the SE it costs $1,400 more and buys the comfort kit, which is the trade the middle of the range is built around.',
          'Above that the grades specialise. The Woodland at $39,900 is all-wheel drive only and the only grade built to leave the tarmac: all-terrain tyres, 8.5 inches of ground clearance against 8.1, Multi-Terrain Select and a 3,500 lb tow hitch, at the cost of 38 mpg combined. The XSE at $41,300 is the sport-trimmed all-wheel-drive car at 42 mpg. The Limited at $43,300 is the only grade with the panoramic glass roof, the 12.9-inch screen and the nine-speaker JBL audio, and it is the one to order if the cabin matters more than the badge.',
          'One gap is worth knowing before you set your heart on a look: the SE gives you the sport trim and the XLE Premium gives you the comfort kit, and no single hybrid grade gives you both. Decide which of the two matters more, or price the plug-in range before committing.',
        ],
      },
      {
        heading: 'Living with the plug-in: charging, warranty and servicing',
        paragraphs: [
          'The plug-in grades split into two charging setups, and the split decides how the car fits into a week. The SE and the GR SPORT use a 7 kW onboard charger on a J1772 connector, and Toyota quotes a 10 to 80 per cent charge in about four hours on a 240-volt Level 2 supply. The XSE and the Woodland get an 11 kW onboard charger with a CCS1 port and DC fast charging, which Toyota says takes the battery from 10 to 80 per cent in around 30 minutes. Toyota’s launch release for the car says a dual-voltage 120/240-volt cable comes with it, so a standard household outlet will charge it overnight.',
          'The practical consequence is that the SE is a car you charge at home and treat as an electric car for the commute, while the XSE and Woodland are the ones that can also take a fast charge on a longer trip. If you regularly drive further than the 52-mile electric range in a day and want to top up en route, that difference is worth the price step; if the car charges in your driveway every night, it is not.',
          'Servicing follows Toyota’s standard schedule: a visit every 5,000 miles or six months, whichever comes first, with the oil change interval set by the owner’s manual and the hybrid system needing no separate routine. ToyotaCare covers factory-scheduled maintenance for two years or 25,000 miles on 2026 models according to Toyota’s ToyotaCare page, though Toyota’s own 2026 RAV4 release text says one year or 10,000 miles — Toyota’s pages disagree, so confirm which applies to your car at the dealer. Roadside assistance runs two years with no mileage limit, and the hybrid battery is warranted for 10 years or 150,000 miles, with the hybrid components covered for 8 years or 100,000 miles.',
          'What none of that covers is the charger itself. If you want a faster home setup than the supplied cable, that is a separate purchase and an electrician’s visit, and it is worth pricing before you decide between the plug-in and the hybrid rather than after.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 RAV4 suits',
      should: [
        'You want SUV space and ride height with hybrid fuel economy rather than a petrol-only SUV.',
        'You can charge at home, which makes the plug-in grades genuinely cheap to run.',
        'You want all-wheel drive without a propshaft and without a big economy penalty.',
        'You occasionally leave the tarmac and want the Woodland’s tyres, clearance and tow hitch.',
        'You want a long standard equipment list without moving up the range.',
      ],
      skip: [
        'You want a petrol-only RAV4: Toyota does not build one for 2026.',
        'You need a third row — the RAV4 seats five.',
        'You want maximum towing: 3,500 lb on the Woodland is the top of the range.',
        'You want the fastest charging and the lowest price together: fast charging is XSE and Woodland only.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Up to 43 mpg combined from a compact SUV without plugging in',
        '324 hp and 52 miles of electric range in the plug-in',
        '12.3-inch cluster, Toyota Safety Sense 4.0 and blind spot monitoring on every grade',
        'Woodland adds real off-road hardware with a factory warranty',
        'Ten grades, so the ladder covers most budgets',
      ],
      cons: [
        'No petrol-only version, so the entry price is higher than a rival’s base model',
        'All-wheel drive costs economy, and the Woodland costs more of it',
        'DC fast charging only on the plug-in XSE and Woodland',
        'The GR SPORT’s bigger wheels cut both electric range and economy',
      ],
    },
    buyingTips: {
      heading: 'Choosing a RAV4 grade',
      paragraphs: [
        'Decide first whether you can plug in. If you can, compare the plug-in SE with the hybrid XLE Premium: they are close in price, and the plug-in gives you 52 miles of electric range while the XLE Premium gives you a power liftgate, heated seats and bigger wheels. If you cannot charge at home, the plug-in premium buys you very little.',
        'If you are staying with the hybrid, the choice comes down to the LE, the XLE Premium and the Woodland. The LE is the value pick, the XLE Premium is the comfort pick, and the Woodland is the one to order if you actually leave the road. The XSE and Limited add equipment and cost economy without adding capability.',
        'Finally, check the packages rather than the grade name. The panoramic moonroof, the driver assist package and the weather package are all priced separately on the XLE Premium, and ordering them can close the gap to the Limited faster than you expect.',
      ],
    },
    faqs: [
      {
        question: 'Is the 2026 RAV4 hybrid only?',
        answer: 'Yes. Every 2026 RAV4 grade is either a hybrid or a plug-in hybrid; Toyota does not offer a petrol-only version. The hybrid makes 226 hp with front-wheel drive and 236 hp with all-wheel drive.',
      },
      {
        question: 'How far can the RAV4 plug-in go on electricity?',
        answer: 'Toyota rates the plug-in SE and XSE at 52 miles of all-electric range, the Woodland at 49 and the GR SPORT at 48. Those are Toyota’s own figures and they depend on temperature, speed and how much of the battery you use.',
      },
      {
        question: 'What is the difference between the RAV4 hybrid and the plug-in hybrid?',
        answer: 'The plug-in adds a larger battery, a more powerful rear motor and a charging port. It makes 324 hp against 226 or 236, and it can cover 48 to 52 miles on electricity alone. It also costs several thousand dollars more.',
      },
      {
        question: 'Does the RAV4 have a third row?',
        answer: 'No. The 2026 RAV4 seats five. Toyota sells larger SUVs with a third row, but the RAV4 is not one of them.',
      },
      {
        question: 'Which RAV4 grades have all-wheel drive?',
        answer: 'The hybrid LE and SE offer it as an option, the XLE Premium offers it as an option, and the Woodland, XSE and Limited are all-wheel drive only. Every plug-in grade is all-wheel drive.',
      },
      {
        question: 'What is the towing capacity of the RAV4?',
        answer: 'Toyota lists a 3,500 lb rating for the Woodland, which comes with a 2-inch tow hitch receiver and wiring. The other grades are not rated for that on the pages used here.',
      },
      {
        question: 'How much cargo space does the RAV4 have?',
        answer: 'Toyota does not publish a cargo volume for the 2026 RAV4 on the pages used here, so this page does not quote one. Check the figure in the brochure or at a dealer before you rely on it.',
      },
      {
        question: 'How long does it take to charge the 2026 RAV4 plug-in hybrid?',
        answer: 'The plug-in SE and GR SPORT use a 7 kW onboard charger and Toyota quotes about four hours for a 10 to 80 per cent charge on 240-volt Level 2 power. The XSE and Woodland have an 11 kW charger with CCS1 and DC fast charging, which Toyota says takes 10 to 80 per cent in around 30 minutes. A dual-voltage 120/240-volt cable is included.',
      },
      {
        question: 'What warranty does the RAV4 hybrid battery have?',
        answer: 'Toyota covers the hybrid battery for 10 years or 150,000 miles and the hybrid components for 8 years or 100,000 miles, both from the date of first use and both transferable. The basic warranty is 36 months or 36,000 miles and the powertrain 60 months or 60,000 miles.',
      },
    ],
    links: [
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The closest rival: petrol or hybrid, with published cargo volumes and a TrailSport grade.',
      },
      {
        label: 'Toyota Corolla spec sheet',
        href: '/quick-look/toyota-corolla-2026',
        description: 'The same company’s compact sedan, if you do not need the extra height and space.',
      },
      {
        label: 'Hyundai Tucson spec sheet',
        href: '/quick-look/hyundai-tucson-2026',
        description: 'The hybrid compact SUV with 231 hp and a conventional six-speed automatic.',
      },
      {
        label: 'Kia Sportage spec sheet',
        href: '/quick-look/kia-sportage-2026',
        description: 'The petrol-only alternative: one engine, six trims and a lower entry price.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'honda-crv-2026': {
    productName: 'Honda CR-V',
    heading: '2026 Honda CR-V: trims, engines and buying guide',
    lead: 'The 2026 Honda CR-V is a five-seat compact SUV sold in the US with a 190 hp 1.5-litre turbo petrol engine or a 204 hp two-motor hybrid, in front- or all-wheel drive and seven trims. It suits buyers who want the most space and the easiest cabin in the class rather than the quickest one.',
    overview: [
      'Honda splits the CR-V into seven trims, and the split that matters is petrol versus hybrid. LX, EX and EX-L use the 1.5-litre turbo with 190 hp and 179 lb-ft. Sport Hybrid, TrailSport Hybrid, Sport-L Hybrid and Sport Touring Hybrid use a 2.0-litre Atkinson-cycle engine with two motors for 204 hp and 247 lb-ft. Both are available with front-wheel drive (which Honda calls 2WD) or all-wheel drive, except the TrailSport and Sport Touring, which are all-wheel drive only.',
      'The hybrid is both more powerful and much more efficient: 40 mpg combined in front-wheel-drive form against 30 for the petrol car. What it gives up is cargo space, because the battery sits under the boot floor. Honda quotes 39.3 cubic feet behind the second row for the petrol car and 36.3 for the hybrids, dropping to 34.7 in the Sport Touring.',
      'New for 2026 is the TrailSport Hybrid, which is the one grade with all-terrain tyres, a lifted-looking stance and an interior you will either love or find loud. Everything on this page is Honda’s own published data, read on November 24, 2026.',
    ],
    priceSection: {
      heading: '2026 CR-V prices by trim',
      paragraphs: [
        'Honda’s published starting MSRPs on November 24, 2026 begin at $30,920 for the front-wheel-drive LX and $32,420 for the all-wheel-drive LX. The EX is $33,150 or $34,650, the EX-L $35,400 or $36,900, and the hybrids start at $35,630 for the front-wheel-drive Sport Hybrid and $37,130 for the all-wheel-drive version. The TrailSport Hybrid is $38,800, the Sport-L Hybrid $38,725 or $40,225, and the Sport Touring Hybrid $42,550.',
        'Those figures exclude Honda’s destination charge, which Honda lists as $1,450 for the 2026 CR-V, as well as taxes, registration and any options. Honda’s own release quotes both the figure without destination and the figure with it, which makes it easy to compare the two on the same page.',
        'The all-wheel-drive premium is $1,500 on every trim that offers both drivetrains, which is unusual consistency in this class and makes the decision simple.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Seven: LX, EX, EX-L, Sport Hybrid, TrailSport Hybrid, Sport-L Hybrid and Sport Touring Hybrid' },
      { term: 'Turbo petrol', detail: '1.5-litre four-cylinder, 190 hp and 179 lb-ft' },
      { term: 'Hybrid', detail: '2.0-litre Atkinson-cycle engine with two motors, 204 hp total and 247 lb-ft' },
      { term: 'Best combined economy', detail: '40 mpg in the front-wheel-drive Sport Hybrid and Sport-L Hybrid' },
      { term: 'Cargo', detail: '39.3 cu ft behind the second row in petrol models, 36.3 in hybrids, 34.7 in the Sport Touring Hybrid' },
      { term: 'Global sales ranking', detail: 'Fifth worldwide on Focus2Move’s January–September 2026 count, down 0.9 per cent year on year — a nine-month tally, not a full-year result' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Two very different powertrains',
        body: 'The 1.5-litre turbo is the simpler choice: 190 hp, a CVT and 30 mpg combined in front-wheel-drive form. The hybrid makes 204 hp through two motors, one of which drives the wheels while the other generates, and it returns 40 mpg. The hybrid also feels quicker from a standstill because the traction motor delivers its torque immediately. If you do a lot of highway miles the gap narrows; if you do a lot of town miles it widens.',
      },
      {
        heading: 'Key features explained',
        title: 'The hybrid costs you cargo space',
        body: 'This is the trade nobody mentions in the brochure. Honda quotes 39.3 cubic feet behind the second row and 76.5 behind the first row for the petrol CR-V. The hybrids drop to 36.3 and 71.8, and the Sport Touring Hybrid to 34.7 behind the second row. Three cubic feet is a large suitcase. If the boot is the reason you are buying a compact SUV, the petrol EX-L is roomier than the more expensive hybrid.',
      },
      {
        heading: 'Key features explained',
        title: 'TrailSport: the one with all-terrain tyres',
        body: 'The TrailSport Hybrid is new for 2026 and it is the only CR-V with Continental CrossContact ATR all-terrain tyres on unique 18-inch wheels, plus TrailSport styling, amber ambient lighting, heated front seats and a heated steering wheel, a 10.2-inch digital instrument display, a power tailgate and a moonroof. It is all-wheel drive only and rated at 35 mpg combined, five below the Sport Hybrid. Honda also says all-wheel-drive CR-Vs get enhanced traction management for low-speed off-road use.',
      },
      {
        heading: 'Key features explained',
        title: 'The cabin, from LX to Sport Touring',
        body: 'Every CR-V gets a freestanding touchscreen, dual-zone climate control and a full set of driver aids. The EX adds the moonroof and heated front seats, the EX-L adds leather-trimmed seats and a power tailgate, and the Sport Touring Hybrid is the only grade with the 12-speaker Bose audio system and Google built-in. The Sport Touring also gets a hands-free power tailgate, which is genuinely useful when you are carrying things.',
      },
      {
        heading: 'Key features explained',
        title: 'Paint and interior choices',
        body: 'Honda lists eight paints: four standard (Solar Silver Metallic, Crystal Black Pearl, Meteorite Gray Metallic and Canyon River Blue Metallic) and four premium (Platinum White Pearl, Ash Green Metallic, Urban Gray Pearl and Radiant Red Metallic). Ash Green is listed for the TrailSport Hybrid only. Interiors come in Black, Gray, Sport Black and Sport Gray, paired to the exterior colour rather than freely chosen.',
      },
    ],
    deepDive: [
      {
        heading: 'Every CR-V configuration, side by side',
        paragraphs: [
          'Honda publishes one price and one economy figure per drivetrain, which makes this the simplest comparison in the class. The all-wheel-drive premium is $1,500 throughout.',
        ],
        table: {
          head: ['Trim', 'Drivetrain', 'Engine', 'Combined mpg', 'Cargo behind row two'],
          rows: [
            ['LX', '2WD', '1.5L turbo, 190 hp', '30', '39.3 cu ft'],
            ['EX', '2WD', '1.5L turbo, 190 hp', '30', '39.3 cu ft'],
            ['EX-L', '2WD', '1.5L turbo, 190 hp', '30', '39.3 cu ft'],
            ['LX, EX, EX-L', 'All-wheel drive', '1.5L turbo, 190 hp', '29', '39.3 cu ft'],
            ['Sport Hybrid', '2WD', '2.0L hybrid, 204 hp', '40', '36.3 cu ft'],
            ['Sport Hybrid', 'All-wheel drive', '2.0L hybrid, 204 hp', '37', '36.3 cu ft'],
            ['TrailSport Hybrid', 'All-wheel drive', '2.0L hybrid, 204 hp', '35', '36.3 cu ft'],
            ['Sport-L Hybrid', '2WD', '2.0L hybrid, 204 hp', '40', '36.3 cu ft'],
            ['Sport-L Hybrid', 'All-wheel drive', '2.0L hybrid, 204 hp', '37', '36.3 cu ft'],
            ['Sport Touring Hybrid', 'All-wheel drive', '2.0L hybrid, 204 hp', '37', '34.7 cu ft'],
          ],
        },
      },
      {
        heading: 'Petrol or hybrid: the honest comparison',
        paragraphs: [
          'The hybrid premium is small at the middle of the range: an all-wheel-drive EX-L is $36,900 and an all-wheel-drive Sport Hybrid is $37,130, so the two are within a few hundred dollars of each other. For that, the hybrid gives you 37 mpg against 29, 14 more horsepower, and it gives up three cubic feet of boot space.',
          'At the bottom of the range the calculation is different. A front-wheel-drive LX at $30,920 is $4,710 cheaper than a front-wheel-drive Sport Hybrid, and at 12,000 miles a year the fuel saving takes years to close that gap. The hybrid makes most sense when you are comparing it with a mid-range petrol trim rather than the base car.',
          'Remember too that the CR-V’s hybrid system is not a plug-in: it charges itself and never needs a cable. If you want electric range, the RAV4 plug-in or a Tesla Model Y is the relevant comparison, not this.',
        ],
      },
      {
        heading: 'Trim by trim: what each step up buys',
        paragraphs: [
          'The petrol ladder is three trims and it is unusually easy to read. The LX at $30,920 front-wheel drive or $32,420 all-wheel drive is the entry car, with the touchscreen, dual-zone climate and the full driver-aid set. The EX at $33,150 or $34,650 adds the moonroof and heated front seats, which is the equipment most buyers in a cold state actually want. The EX-L at $35,400 or $36,900 adds leather-trimmed seats and a power tailgate, and it is the roomiest CR-V you can buy at 39.3 cubic feet behind the second row.',
          'The hybrid ladder is four trims and starts where the petrol EX-L ends. The Sport Hybrid at $35,630 front-wheel drive or $37,130 all-wheel drive is the value hybrid and the one that returns 40 mpg combined with front-wheel drive. The Sport-L Hybrid at $38,725 or $40,225 adds leather-trimmed seats to the hybrid, which is the combination the Sport Hybrid cannot offer. The TrailSport Hybrid at $38,800 is the off-road-styled one, all-wheel drive only, with all-terrain tyres and 35 mpg combined. The Sport Touring Hybrid at $42,550 is the top of the range and the only way to get the 12-speaker Bose audio and Google built-in, and it is also the smallest-boot CR-V at 34.7 cubic feet.',
          'The pattern to notice is that each hybrid trim is priced against a petrol trim one rung up rather than against its own equivalent. A front-wheel-drive Sport Hybrid at $35,630 sits within a few hundred dollars of a front-wheel-drive EX-L at $35,400, so the choice at that point is leather and a power tailgate against 10 mpg and 14 more horsepower. That is the decision the range is built around, and there is no wrong answer — only a different priority.',
        ],
      },
      {
        heading: 'Servicing, towing and what the tank means for a week',
        paragraphs: [
          'Honda’s 2026 CR-V specification sheet lists a maintenance program of one year or 12,000 miles on every trim, and states that the car needs no scheduled tune-ups for 100,000 miles. The itemised schedule — oil and filter, tyre rotation, brake inspection, cabin and engine filters — lives in the owner’s manual, which this page does not quote from, so no single service interval is given here. What the specification sheet does establish is that the first year of routine servicing is included and that there is no tune-up to budget for in the first 100,000 miles.',
          'Towing is modest and worth knowing before you plan around it. Honda rates the petrol CR-V at a maximum of 1,500 lb and the hybrid at 1,000 lb, and both figures require Honda’s accessory towing equipment. That is enough for a small utility trailer, a pair of jet skis or a light boat, and not enough for a car trailer or a large camper. If towing is on your list, a petrol trim is the version with the higher rating; if it is not, the hybrid’s lower figure costs you nothing.',
          'The fuel tank is 14 gallons on both the petrol and the hybrid, according to Honda’s specifications. With the front-wheel-drive hybrid rated at 40 mpg combined, that works out to roughly 560 miles between fills on paper — arithmetic on the rated figure rather than a measured range, but it explains why the hybrid covers about a third more distance between fills than a 30 mpg petrol car on the same tank.',
          'One ownership point that does not appear on a spec sheet: the hybrid’s smaller cargo volume is the price of the battery under the boot floor, and it is the only place in this comparison where the more expensive car is also the less practical one. If you regularly carry a large pram, a dog crate or a week of luggage for four, sit the petrol and hybrid boots side by side before you decide.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 CR-V suits',
      should: [
        'You want the roomiest boot and the most usable cabin in the compact SUV class.',
        'You want 40 mpg without plugging in, and you are happy to give up a little cargo space for it.',
        'You want all-wheel drive for $1,500 rather than a big jump in trim.',
        'You want a simple, comfortable family car with physical controls for the climate.',
        'You occasionally leave the tarmac and want the TrailSport’s tyres and traction management.',
      ],
      skip: [
        'You want a plug-in hybrid with electric range — the CR-V does not offer one.',
        'You need maximum boot space and maximum economy at the same time: the hybrid gives up cargo.',
        'You want three rows of seats. The CR-V seats five.',
        'You want a sporty drive: the hybrid is quick enough but this is a comfort-first SUV.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        '40 mpg combined in the front-wheel-drive hybrid',
        'More cargo space than most rivals in petrol form',
        'All-wheel drive costs the same $1,500 on every trim',
        'Google built-in and Bose audio on the Sport Touring Hybrid',
        'New TrailSport Hybrid with all-terrain tyres and standard all-wheel drive',
      ],
      cons: [
        'The hybrid loses three cubic feet of cargo space, and the Sport Touring loses more',
        'Ash Green Metallic is TrailSport-only',
        'No plug-in version, so no electric-only running',
        'The TrailSport’s all-terrain tyres cost 5 mpg against the Sport Hybrid',
      ],
    },
    buyingTips: {
      heading: 'Picking a CR-V trim',
      paragraphs: [
        'Compare the all-wheel-drive EX-L with the all-wheel-drive Sport Hybrid first. They are within a few hundred dollars, one gives you leather and the other gives you 37 mpg and more power. That single comparison decides the car for most buyers, and the answer depends on whether you value the trim or the fuel bill.',
        'If you are shopping at the bottom of the range, the front-wheel-drive LX is the value pick and the all-wheel-drive EX is the sensible family one, because it adds the moonroof and heated seats for a modest step. The Sport Touring Hybrid is the only way to get the Bose system and Google built-in, and it is also the smallest-boot CR-V.',
        'Check the colour availability before you settle on a trim. Honda pairs interiors to exteriors and limits some paints to one grade, so the combination you want may only exist on a different trim.',
      ],
    },
    faqs: [
      {
        question: 'How many trims does the 2026 CR-V come in?',
        answer: 'Seven: LX, EX, EX-L, Sport Hybrid, TrailSport Hybrid, Sport-L Hybrid and Sport Touring Hybrid. With front- and all-wheel drive that makes twelve separate configurations.',
      },
      {
        question: 'Which 2026 CR-V gets the best fuel economy?',
        answer: 'The front-wheel-drive Sport Hybrid and Sport-L Hybrid, both rated at 40 mpg combined. All-wheel drive drops them to 37, the TrailSport Hybrid to 35, and the petrol models are rated at 30 with front-wheel drive and 29 with all-wheel drive.',
      },
      {
        question: 'Does the CR-V hybrid lose cargo space?',
        answer: 'Yes. Honda quotes 39.3 cubic feet behind the second row for the petrol car and 36.3 for the hybrids, with the Sport Touring Hybrid at 34.7. Behind the first row the figures are 76.5 and 71.8.',
      },
      {
        question: 'Is the CR-V a plug-in hybrid?',
        answer: 'No. The CR-V hybrid charges itself from the engine and from regenerative braking; there is no charging port and no electric-only range figure. Toyota’s RAV4 is the rival that offers a plug-in.',
      },
      {
        question: 'What is the CR-V TrailSport?',
        answer: 'A new hybrid grade for 2026 with standard all-wheel drive, all-terrain tyres on unique 18-inch wheels, TrailSport styling, heated seats and steering wheel, a 10.2-inch digital display and a power tailgate. It is rated at 35 mpg combined.',
      },
      {
        question: 'How much is all-wheel drive on the CR-V?',
        answer: 'Honda prices it at $1,500 on every trim that offers both drivetrains, which in this case is every trim except the TrailSport Hybrid and the Sport Touring Hybrid, which are all-wheel drive only.',
      },
      {
        question: 'How big is the CR-V inside?',
        answer: 'Honda lists 106.0 cubic feet of passenger volume for the LX and 103.5 for the other trims, a 184.8-inch overall length, a 73.5-inch width and a 106.3-inch wheelbase. Height is 66.2 inches with front-wheel drive and 66.5 with all-wheel drive.',
      },
      {
        question: 'How much can the 2026 CR-V tow?',
        answer: 'Honda rates the petrol CR-V at a maximum of 1,500 lb and the hybrid at 1,000 lb, both with Honda’s accessory towing equipment fitted. That covers a small utility trailer or light watercraft, not a car trailer.',
      },
      {
        question: 'How big is the CR-V fuel tank?',
        answer: 'Honda lists a 14-gallon tank for both the petrol and the hybrid CR-V. At the front-wheel-drive hybrid’s 40 mpg combined rating that is roughly 560 miles between fills on paper, which is arithmetic on the rated figure rather than a measured range.',
      },
    ],
    links: [
      {
        label: 'Toyota RAV4 spec sheet',
        href: '/quick-look/toyota-rav4-2026',
        description: 'The direct rival, and the one that offers a plug-in hybrid with 52 miles of electric range.',
      },
      {
        label: 'Kia Sportage spec sheet',
        href: '/quick-look/kia-sportage-2026',
        description: 'The petrol-only alternative at a lower entry price, with no hybrid in its range.',
      },
      {
        label: 'Volkswagen Tiguan spec sheet',
        href: '/quick-look/volkswagen-tiguan-2026',
        description: 'The other non-hybrid option in this class, with a 268 hp top trim.',
      },
      {
        label: 'Tesla Model Y spec sheet',
        href: '/quick-look/tesla-model-y-2026',
        description: 'The electric alternative if you can charge at home and want to skip petrol entirely.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'chevrolet-silverado-1500-2026': {
    productName: 'Chevrolet Silverado 1500',
    heading: '2026 Chevrolet Silverado 1500: trims, engines and buying guide',
    lead: 'The 2026 Chevrolet Silverado 1500 is a full-size pickup sold in the US in nine trims, from the WT work truck to the off-road ZR2, with four engines and the choice of rear- or four-wheel drive. It suits buyers who tow, haul or fill a bed regularly and want a truck that can be ordered as basic or as plush as they like.',
    overview: [
      'Chevrolet does not sell one Silverado with a long options list. It sells nine named trims, and each one moves the truck’s purpose: the WT is a work truck, the Custom and LT are the volume sellers, the two Trail Boss trims add off-road hardware, the LTZ and High Country add leather and comfort, and the ZR2 is the low-volume off-road flagship. Choosing a Silverado is mostly choosing where on that ladder you stop.',
      'The engine list is the other half of the decision. Chevrolet offers a 2.7L turbo four, a 5.3L V8, a 6.2L V8 and a 3.0L Duramax diesel, and the transmission changes with them: an eight-speed automatic behind the 2.7L and a ten-speed behind the V8s and the diesel. The 2.7L is not a penalty box — Chevrolet rates it at 310 hp and 430 lb-ft, which is more torque than the 5.3L V8’s 383 lb-ft — but it is the four-cylinder, and buyers who tow heavy trailers still gravitate to the diesel for its 495 lb-ft.',
      'The capability figures are the ones to hold on to. Chevrolet quotes up to 13,300 lb of trailering and up to 2,260 lb of payload, both on properly equipped trucks rather than on every Silverado on the lot, and 89.1 cubic feet of Durabed volume. Those three numbers are what separate this truck from a mid-size pickup, and they vary by cab, bed, drivetrain and package — so the only figure that matters is the one printed on the window sticker of the truck you are actually buying.',
      'Everything on this page comes from Chevrolet’s own model, trim and destination-freight pages, read on November 24, 2026. There is no road test here and no measurement of our own; where Chevrolet does not publish a figure, it is left out rather than estimated.',
    ],
    priceSection: {
      heading: '2026 Silverado 1500 prices, and the fee Chevrolet adds afterwards',
      paragraphs: [
        'Chevrolet’s consumer Silverado page lists starting MSRPs of $36,900 for the WT, $42,400 for the Custom, $47,900 for the LT, $51,300 for the RST, $52,900 for the Custom Trail Boss, $58,000 for the LTZ, $59,700 for the LT Trail Boss, $62,900 for the High Country and $71,800 for the ZR2. Those are starting figures before options, and a four-wheel-drive truck or a Crew cab will sit above them.',
        'Every one of those numbers leaves out Chevrolet’s destination freight charge, which the company lists at $2,795. That is not a rounding error on a $36,900 truck: it is roughly eight per cent of the WT’s starting figure, and it applies whether you buy the work truck or the ZR2. Tax, title, licence and dealer fees come on top of that again, so the drive-away number is always higher than the number in the advert.',
        'One inconsistency is worth knowing about because it will confuse your own research. Chevrolet’s consumer Silverado page shows the WT at $36,900, while its commercial Silverado page shows $37,200 for the same model year. Both are Chevrolet pages, published at the same time. Treat the consumer figure as the one to quote at a dealer and expect the difference to be explained as a fleet or commercial listing, but do not be surprised if a sales sheet shows the higher number.',
        'Chevrolet has repriced the Silverado repeatedly through recent model years, so a figure from a review, a video or an earlier listing is not a figure you can hold a dealer to. Check the current window sticker for the exact truck, because the trim price and the truck price are rarely the same thing once cab, bed and drivetrain are chosen.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Nine: WT, Custom, LT, RST, Custom Trail Boss, LTZ, LT Trail Boss, High Country and ZR2' },
      { term: 'Engines', detail: '2.7L turbo four (310 hp, 430 lb-ft), 5.3L V8 (355 hp, 383 lb-ft), 6.2L V8 (420 hp, 460 lb-ft), 3.0L Duramax diesel (305 hp, 495 lb-ft)' },
      { term: 'Transmissions', detail: 'Eight-speed automatic with the 2.7L; ten-speed automatic with the V8s and the diesel' },
      { term: 'Max trailering', detail: '13,300 lb on properly equipped models' },
      { term: 'Max payload', detail: '2,260 lb' },
      { term: 'Durabed volume', detail: '89.1 cu ft, with 5 ft 10 in and 6 ft 6 in bed lengths' },
      { term: 'Destination freight', detail: '$2,795, excluded from every starting MSRP above' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Four engines, two very different characters',
        body: 'The 2.7L turbo is the standard engine on the WT, Custom, LT and RST, and Chevrolet rates it at 310 hp and 430 lb-ft. That torque figure is higher than the 5.3L V8’s 383 lb-ft, which is why the four-cylinder does not feel like the cheap option in normal driving: turbo torque arrives early, and the eight-speed automatic keeps it there. The V8s are for buyers who want the sound and the simpler long-term ownership story, and the 6.2L is the one to have if you want the most power Chevrolet puts in a Silverado at 420 hp and 460 lb-ft. The diesel is the towing pick: 305 hp but 495 lb-ft, through the same ten-speed as the V8s.',
      },
      {
        heading: 'Key features explained',
        title: 'What 13,300 lb of trailering actually requires',
        body: 'That is Chevrolet’s maximum, and it is not the rating of a base WT. It depends on the Max Trailering package, the cab and bed combination, the drivetrain, the axle ratio and the engine. A four-wheel-drive Crew cab with a short bed will not automatically tow 13,300 lb, and a two-wheel-drive truck with the right package may tow more than a four-wheel-drive one. The number to use is the one on the door jamb and in the trailering guide for the exact configuration, and the payload figure matters just as much: a 2,260 lb maximum is reduced by passengers, tools and anything else in the cab or bed before you add tongue weight.',
      },
      {
        heading: 'Key features explained',
        title: 'The Durabed and the two bed lengths',
        body: 'Chevrolet quotes 89.1 cubic feet of Durabed volume, which is the figure that makes this a full-size truck rather than a lifestyle pickup. The bed comes in 5 ft 10 in and 6 ft 6 in lengths, and the shorter bed is the one that keeps the truck usable in a normal garage. If you carry sheets of plywood or a quad, the longer bed is the one to order; if the truck is a daily driver that occasionally hauls, the short bed with a Crew cab is the combination most buyers end up in.',
      },
      {
        heading: 'Key features explained',
        title: 'From work truck to High Country',
        body: 'The WT is the vinyl-and-hard-plastic truck that fleets buy: the 2.7L turbo, a functional cabin and nothing decorative. The Custom and LT are where most private buyers start, and the LT is the first trim that opens up the 5.3L V8. The RST is the street-styled version. The Custom Trail Boss and LT Trail Boss add the lifted off-road package, with the LT Trail Boss bringing the 5.3L V8 as standard. The LTZ adds leather, and the High Country is the most comfortable of the mainstream trims, with leather and open-pore wood trim. The ZR2 sits above all of it as the off-road flagship with the 6.2L V8.',
      },
      {
        heading: 'Key features explained',
        title: 'Paint is published per configuration, not as one list',
        body: 'Chevrolet does not publish a single Silverado colour chart on the pages used here; its build tool lists paint against each configuration instead. For the Custom, that list reads White Sands, Summit White, Red Hot, Black, Sterling Gray Metallic and Riptide Blue Metallic. Other trims show a different set. That matters if you have a colour in mind, because the paint you want may only be offered on a trim you had not considered, and the only reliable way to check is to build the exact truck on chevrolet.com rather than trusting a brochure palette.',
      },
    ],
    deepDive: [
      {
        heading: 'Every 2026 Silverado 1500 trim, side by side',
        paragraphs: [
          'The nine trims fall into four groups: work trucks, volume trims, off-road trims and the luxury and flagship pair. The table below puts the starting figures next to each other so the gaps are visible. Every figure is a starting MSRP before the $2,795 destination freight charge.',
        ],
        table: {
          head: ['Trim', 'Starting MSRP', 'Standard engine', 'Position in the range'],
          rows: [
            ['WT', '$36,900', '2.7L turbo', 'Work truck'],
            ['Custom', '$42,400', '2.7L turbo', 'Volume trim'],
            ['LT', '$47,900', '2.7L turbo', 'Volume trim, V8 available'],
            ['RST', '$51,300', '2.7L turbo', 'Street-styled trim'],
            ['Custom Trail Boss', '$52,900', '2.7L turbo', 'Off-road trim'],
            ['LTZ', '$58,000', '5.3L V8', 'Leather trim'],
            ['LT Trail Boss', '$59,700', '5.3L V8', 'Off-road trim'],
            ['High Country', '$62,900', '5.3L V8', 'Luxury trim, 6.2L available'],
            ['ZR2', '$71,800', '6.2L V8', 'Off-road flagship'],
          ],
        },
      },
      {
        heading: 'Which engine to pick, and why the answer is usually the V8 or the diesel',
        paragraphs: [
          'If the truck is a daily driver that occasionally tows a trailer under 7,000 lb, the 2.7L turbo is the rational choice. It makes more torque than the 5.3L V8, it is the cheapest way into the truck, and the eight-speed automatic is well matched to it. The trade is refinement and the long-term resale story: a V8 badge still carries weight in the used market, and the 5.3L is the engine most buyers expect.',
          'If you tow regularly, the diesel is the one to test. Its 495 lb-ft is the highest torque figure in the range, it arrives at low revs, and it returns better fuel economy on a long highway run than either V8. The 6.2L V8 is the choice for the buyer who wants the most power and does not care about the fuel bill; it is standard on the ZR2 and available on the High Country, which is also the only way to get it on a comfortable truck.',
          'What none of that changes is the paperwork. Trailering and payload ratings are configuration-specific, so the engine you choose only sets the ceiling. The window sticker sets the number.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Silverado 1500 suits',
      should: [
        'You tow a trailer, boat or car regularly and need a rating above 10,000 lb.',
        'You use the bed for work and want the 89.1 cu ft Durabed rather than a mid-size box.',
        'You want a truck you can order as basic as a WT or as finished as a High Country.',
        'You want a diesel option, which several rivals in this class do not offer.',
        'You want the V8 sound and the simpler servicing story of a large petrol engine.',
      ],
      skip: [
        'You mostly drive in town and park in a garage: a mid-size pickup is easier to live with.',
        'You want the lowest possible running costs: the diesel helps, but a hybrid SUV will beat any Silverado.',
        'You need a third row of seats. The Silverado seats up to six across two rows.',
        'You want the 13,300 lb figure on the cheapest truck: it needs the right package and configuration.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Nine trims covering work truck to off-road flagship',
        'Four engines, including a diesel with 495 lb-ft',
        'Up to 13,300 lb of trailering and 2,260 lb of payload',
        '89.1 cu ft Durabed with two bed lengths',
        'The 2.7L turbo makes more torque than the base V8',
      ],
      cons: [
        'Every starting figure excludes a $2,795 destination freight charge',
        'Chevrolet’s own consumer and commercial pages disagree on the WT starting figure',
        'No single published paint list: colours depend on the configuration',
        'The 6.2L V8 and the ZR2 hardware sit at the top of the range only',
      ],
    },
    buyingTips: {
      heading: 'Ordering a Silverado without overpaying for the wrong option',
      paragraphs: [
        'Start with the trailer, not the trim. Work out the loaded weight of what you tow, add a margin, and then look for the configuration whose door-jamb rating covers it. That single step decides the cab, the bed, the drivetrain and often the engine, and it stops you paying for a High Country you did not need or settling for a WT that cannot do the job.',
        'Then decide between the LT and the LTZ. The LT is the value point in the range: it opens up the 5.3L V8 and it is $10,100 below the LTZ. The LTZ buys leather and a more finished cabin for that step, and the High Country adds the top trim finish and the 6.2L option for another $4,900. If leather is not a priority, the LT with the V8 is the sensible truck.',
        'Finally, check three things on the sticker before you sign: the destination charge, the trailering package code and the payload rating on the door jamb. The first is the fee most often left out of online comparisons, the second decides whether the truck can tow what you need, and the third is the number that runs out first once you load the bed and the cab.',
      ],
    },
    faqs: [
      {
        question: 'How many trims does the 2026 Silverado 1500 come in?',
        answer: 'Nine: WT, Custom, LT, RST, Custom Trail Boss, LTZ, LT Trail Boss, High Country and ZR2. Starting MSRPs run from $36,900 for the WT to $71,800 for the ZR2, before Chevrolet’s $2,795 destination freight charge.',
      },
      {
        question: 'What is the towing capacity of the 2026 Silverado 1500?',
        answer: 'Chevrolet quotes a maximum of 13,300 lb on properly equipped models, which means the right engine, axle ratio, cab and bed combination and the Max Trailering package. The rating for a specific truck is on its door jamb, not in the headline figure.',
      },
      {
        question: 'Which engines are available in the 2026 Silverado 1500?',
        answer: 'A 2.7L turbo four with 310 hp and 430 lb-ft, a 5.3L V8 with 355 hp and 383 lb-ft, a 6.2L V8 with 420 hp and 460 lb-ft and a 3.0L Duramax diesel with 305 hp and 495 lb-ft. The 2.7L uses an eight-speed automatic and the others a ten-speed.',
      },
      {
        question: 'How much is the destination charge on a Silverado?',
        answer: 'Chevrolet lists a destination freight charge of $2,795, which is not included in any of its starting MSRPs. Tax, title, licence and dealer fees are additional.',
      },
      {
        question: 'Is the 2.7L turbo weaker than the V8?',
        answer: 'It makes less power — 310 hp against the 5.3L V8’s 355 hp — but more torque, 430 lb-ft against 383 lb-ft. In normal driving it pulls strongly because that torque arrives early; the V8 is the choice for buyers who want the larger engine for towing or resale.',
      },
      {
        question: 'Which Silverado trim has the 6.2L V8?',
        answer: 'The 6.2L V8 is standard on the ZR2 and available on the High Country. It is not offered on the cheaper trims.',
      },
      {
        question: 'Why do two Chevrolet pages show different Silverado prices?',
        answer: 'Chevrolet’s consumer Silverado page lists the WT at $36,900 while its commercial page lists $37,200 for the same model year. That is a difference on Chevrolet’s own site, and it is why the figure on the exact truck matters more than any published starting number.',
      },
    ],
    links: [
      {
        label: 'Ford F-150 spec sheet',
        href: '/quick-look/ford-f-150-2026',
        description: 'The direct rival: same job, a different engine list and a different trim ladder.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'toyota-camry-2026': {
    productName: 'Toyota Camry',
    heading: '2026 Toyota Camry: grades, hybrid specs and buying guide',
    lead: 'The 2026 Toyota Camry is a mid-size four-door sedan sold in the US as a hybrid only, in five grades from the LE to the XSE, with front-wheel drive or electronic on-demand all-wheel drive. It suits buyers who want a comfortable sedan that returns up to 51 mpg combined without ever plugging in.',
    overview: [
      'The biggest change to understand before anything else: there is no petrol-only Camry for 2026 in the US. Every grade uses the same 2.5-litre four-cylinder hybrid system with two electric motors, a continuously variable transmission and a rating of 225 hp net combined with front-wheel drive, or 232 hp when all-wheel drive is fitted. The difference between the five grades is equipment and finish, not the drivetrain.',
      'That makes the Camry easy to shop and slightly odd to compare. There is no engine upgrade to agonise over — only how much cabin you want — and the economy gap between grades comes from wheels and weight rather than from the hybrid system. Toyota rates the LE at 52 city, 49 highway and 51 combined mpg, and the SE, Nightshade, XLE and XSE at 46 combined.',
      'The other decision is all-wheel drive. Toyota offers electronic on-demand all-wheel drive on every grade, and it is the same system across the range: the rear axle is driven by a separate electric motor with no mechanical link to the front, which is why it can be added to a hybrid without redesigning the car. It costs $1,525 on every grade and it costs fuel economy — Toyota publishes a separate, lower rating for the all-wheel-drive versions, from 50 mpg combined in the LE down to 43 in the XSE — and Toyota’s own BuyAToyota model list prices each of the five all-wheel-drive grades, so both sets of figures appear on this page.',
      'Every number here comes from Toyota’s own trim, performance and comparison pages, read on November 24, 2026. Nothing has been measured by us, and where Toyota does not publish a figure it is missing from this page rather than estimated.',
    ],
    priceSection: {
      heading: '2026 Camry prices by grade, before Toyota’s delivery fee',
      paragraphs: [
        'Toyota lists the LE at $29,600, the SE at $32,100, the Nightshade at $33,100, the XLE at $34,800 and the XSE at $36,000. Those are starting MSRPs for the front-wheel-drive cars, and the steps between them are small: $2,500 from LE to SE, $1,000 from SE to Nightshade, $1,700 from Nightshade to XLE and $1,200 from XLE to XSE.',
        'All five exclude Toyota’s delivery, processing and handling fee, which the company lists at $1,295. Add tax, title, licence and dealer fees, and the gap between the cheapest and dearest Camry is still under $8,000 before options — a narrow spread for a car that changes character as much as this one does between the LE and the XSE.',
        'All-wheel drive is a flat $1,525 on every grade, which makes it unusually easy to price: the LE goes from $29,600 to $31,125, the SE from $32,100 to $33,625, the Nightshade from $33,100 to $34,625, the XLE from $34,800 to $36,325 and the XSE from $36,000 to $37,525. Toyota publishes those all-wheel-drive base MSRPs on its own BuyAToyota model list rather than on the trim page, which is why a buyer comparing only the trim table can come away thinking no such figure exists.',
        'As always with a Toyota, dealer stock and factory incentives move the real transaction price well away from the sticker. The numbers here are the manufacturer’s, dated, and useful for comparing grades — not a prediction of what you will pay.',
      ],
    },
    keyFacts: [
      { term: 'Grades', detail: 'Five: LE, SE, Nightshade, XLE and XSE' },
      { term: 'Powertrain', detail: '2.5L four-cylinder hybrid with two electric motors, hybrid-only across the range' },
      { term: 'Output', detail: '225 hp net combined with front-wheel drive, 232 hp with all-wheel drive' },
      { term: 'Best economy', detail: '51 mpg combined in the LE with front-wheel drive, 50 with all-wheel drive' },
      { term: 'Other grades', detail: '46 mpg combined for the SE, Nightshade, XLE and XSE' },
      { term: 'All-wheel drive', detail: 'Electronic on-demand, available on every grade, no mechanical link to the rear axle' },
      { term: 'Delivery fee', detail: '$1,295, excluded from every starting MSRP above' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'One hybrid system, two power figures',
        body: 'Toyota quotes 225 hp net combined for the front-wheel-drive Camry and 232 hp for the all-wheel-drive version. The extra power comes from the rear electric motor that drives the back axle, not from a different engine: the 2.5-litre four-cylinder and the front motor assembly are the same in every car. That is why the all-wheel-drive system can be added to any grade without changing the transmission tunnel, and why the car still returns hybrid economy rather than dropping to a conventional all-wheel-drive penalty.',
      },
      {
        heading: 'Key features explained',
        title: 'Why the LE is nine mpg better than the XSE',
        body: 'The 51 mpg combined figure belongs to the LE, and the 46 mpg figure to the SE, Nightshade, XLE and XSE. Nothing in the hybrid system changes between them. The difference is the wheels and the weight that comes with the bigger ones: the LE rides on the smallest wheels in the range, and the sport and premium grades step up to larger, wider, heavier wheels with more grip. If economy is the reason you are buying the Camry, the LE is not just the cheapest grade — it is the most efficient one, and the gap is real rather than a rounding difference.',
      },
      {
        heading: 'Key features explained',
        title: 'All-wheel drive without a driveshaft',
        body: 'Toyota’s electronic on-demand all-wheel drive uses a separate electric motor on the rear axle. There is no propshaft running the length of the car and no transfer case, so the floor stays flat and the weight penalty is small. The system sends torque to the rear when the front wheels lose grip, which is exactly what you want on a wet or snowy commute. It is not a system for off-road driving and it does not turn the Camry into a winter vehicle on its own — tyres still do most of that work — but it is the cheapest way into an all-wheel-drive hybrid sedan in this class.',
      },
      {
        heading: 'Key features explained',
        title: 'What the grades actually buy you',
        body: 'The LE is the value grade: cloth seats, the smaller touchscreen and the best economy in the range. The SE adds a sport-tuned suspension, SofTex seats and larger wheels, and it is the grade to pick if you want the car to feel tighter without paying for leather. The Nightshade is an SE with blacked-out exterior trim and wheels, which is a styling decision rather than a dynamic one. The XLE is the comfort grade, with leather-trimmed seats, a 12.3-inch touchscreen and heated and ventilated front seats. The XSE is the XLE’s equipment with a sport finish, and it is the only grade that offers the two-tone roof.',
      },
      {
        heading: 'Key features explained',
        title: 'Ten colours, and one two-tone option',
        body: 'Toyota lists ten exterior colours for the 2026 Camry, including Ocean Gem, Wind Chill Pearl, Heavy Metal and Supersonic Red. The two-tone option — a black roof over a body colour — is offered on the XSE only, and only with Ocean Gem, Wind Chill Pearl, Heavy Metal or Supersonic Red. If you have seen a two-tone Camry in a photograph and want that exact car, it is an XSE, and it is one of four colours. Every other combination on the range is a single colour.',
      },
    ],
    deepDive: [
      {
        heading: 'Every 2026 Camry grade, side by side',
        paragraphs: [
          'The table puts the five grades next to each other with the figures Toyota publishes. The economy column is the one that changes most between them, and it changes for reasons that have nothing to do with the engine.',
        ],
        table: {
          head: ['Grade', 'Starting MSRP', 'Combined mpg', 'Character'],
          rows: [
            ['LE', '$29,600 ($31,125 AWD)', '51 (FWD), 50 (AWD)', 'Value grade, best economy'],
            ['SE', '$32,100 ($33,625 AWD)', '46', 'Sport suspension, SofTex seats'],
            ['Nightshade', '$33,100 ($34,625 AWD)', '46', 'SE with blackout trim'],
            ['XLE', '$34,800 ($36,325 AWD)', '46', 'Leather, 12.3-inch screen, ventilated seats'],
            ['XSE', '$36,000 ($37,525 AWD)', '43 with AWD', 'XLE equipment, two-tone roof option'],
          ],
        },
      },
      {
        heading: 'Front-wheel drive or all-wheel drive: the honest calculation',
        paragraphs: [
          'All-wheel drive costs money and about one mpg combined on the LE, and Toyota’s own ratings for the all-wheel-drive versions of the other grades are lower still. In exchange you get a car that does not spin its front wheels on a wet junction and that will climb a snowy driveway with the right tyres. If you live somewhere with real winters, that is worth paying for on a sedan this size.',
          'If you do not, the front-wheel-drive car is the better buy on every measure: cheaper, lighter, more economical and simpler. The Camry is a front-engined, front-driven sedan at heart, and the hybrid system’s low-end torque already makes it easy to drive in traffic without needing drive to the rear axle.',
          'The price of the decision is $1,525 whatever grade you pick, so it is one of the few options on a new car that can be budgeted exactly. The economy cost is not uniform, though: the LE loses one mpg combined, the SE, Nightshade and XLE lose none on Toyota’s ratings, and the XSE drops from 46 to 43. That makes all-wheel drive easiest to justify on the LE and hardest on the XSE.',
        ],
      },
      {
        heading: 'Living with a self-charging hybrid: what ownership actually looks like',
        paragraphs: [
          'The Camry never needs a cable. Its battery is small and its job is to buffer the engine rather than to drive the car any real distance on its own, so there is no charging routine to learn and no home charger to install. In town the engine shuts down at low speed and the car creeps on the electric motor; on the motorway the engine does the work and the electric side helps under acceleration and during coasting.',
          'Two habits make a measurable difference to the figure on the trip computer. The first is braking smoothly: the car recovers energy whenever you lift off or brake gently, and a late, hard stop throws away energy that a longer, earlier application would have captured. The second is anticipation — a hybrid rewards a steady throttle more than a conventional petrol car does, because every moment of unnecessary acceleration is fuel the system has to replace.',
          'The transmission is a continuously variable unit, and it is the thing most buyers notice first on a test drive: the engine note rises and falls with demand rather than with road speed. That is normal for this kind of hybrid and it is smooth in steady driving, but if you dislike the effect, drive the car before you commit rather than reading about it. Toyota has tuned this generation to feel less elastic than earlier hybrids, but it is still a CVT at heart.',
          'What the hybrid does not change is the shape of the car. The Camry is a four-door sedan with a sedan’s boot and a sedan’s ride height; if your reason for shopping is cargo space or a high seating position, no amount of hybrid engineering will fix it, and an SUV is the honest answer. The hybrid’s value is in the fuel bill and the refinement, not in versatility.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Camry suits',
      should: [
        'You want a mid-size sedan that returns around 50 mpg without a charging cable.',
        'You want all-wheel drive available on every grade rather than on one special trim.',
        'You drive long highway distances and value a quiet, comfortable cabin.',
        'You want the reliability and resale of a mainstream Toyota sedan.',
        'You want a car that is cheap to run and does not need a home charger.',
      ],
      skip: [
        'You want a manual gearbox or a petrol-only engine: neither exists in the 2026 US range.',
        'You need a hatchback or a wagon body. The Camry is a four-door sedan only.',
        'You want maximum boot space: an SUV will beat any sedan in this class.',
        'You want a plug-in hybrid with electric-only range. The Camry is a self-charging hybrid.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        '51 mpg combined in the LE without plugging in',
        '225 hp net combined, or 232 hp with all-wheel drive',
        'All-wheel drive offered on every grade',
        'Toyota Safety Sense 3.0 standard across the range',
        'A narrow spread of prices between the base and top grades',
      ],
      cons: [
        'No petrol-only option for 2026 in the US',
        'Bigger wheels cost the SE, Nightshade, XLE and XSE five mpg combined',
        'The XSE loses three mpg combined with all-wheel drive, where the other grades lose one or none',
        'The two-tone roof is XSE-only and limited to four colours',
      ],
    },
    buyingTips: {
      heading: 'Choosing a Camry grade',
      paragraphs: [
        'Start with the LE unless you specifically want the sportier feel. It is the cheapest grade, it is the most economical, and it has the same hybrid system, the same safety equipment and the same cabin space as the rest. The $2,500 step to the SE buys a firmer suspension and better seats, which is worth it if you drive enthusiastically; if you do not, that money buys nothing you will notice on a commute.',
        'The real decision is between the SE and the XLE, not between the LE and the XSE. The SE is the sporty value car and the XLE is the comfort car, and they are $2,700 apart. Sit in both: the XLE’s leather seats, larger screen and ventilated front seats are the difference between a good mid-size sedan and a comfortable one, and ventilated seats matter more than horsepower in a hot state.',
        'Then decide on all-wheel drive before you fall in love with a colour. Toyota publishes paint and all-wheel-drive availability by grade, so the combination you want may only exist on one grade — and the two-tone roof narrows it further. Build the exact car on toyota.com and take the printout to the dealer rather than negotiating from photographs.',
      ],
    },
    faqs: [
      {
        question: 'Is the 2026 Camry a hybrid only?',
        answer: 'Yes. In the US the 2026 Camry is sold only as a hybrid, with a 2.5-litre four-cylinder engine and two electric motors in every grade. There is no petrol-only version.',
      },
      {
        question: 'How much horsepower does the 2026 Camry have?',
        answer: 'Toyota quotes 225 hp net combined with front-wheel drive and 232 hp with all-wheel drive. The extra power in the all-wheel-drive car comes from the rear electric motor rather than a different engine.',
      },
      {
        question: 'What mpg does the 2026 Camry get?',
        answer: 'The LE is rated 52 city, 49 highway and 51 combined mpg with front-wheel drive, and 50 combined with all-wheel drive. The SE, Nightshade and XLE are rated 46 mpg combined, and the XSE 46 with front-wheel drive or 43 with all-wheel drive.',
      },
      {
        question: 'Does the Camry come with all-wheel drive?',
        answer: 'Yes, Toyota offers electronic on-demand all-wheel drive on every grade for $1,525 above the front-wheel-drive price. A separate electric motor drives the rear axle, with no mechanical link to the front, and the all-wheel-drive grades are rated lower on fuel economy — 50 mpg combined in the LE, 46 in the SE, Nightshade and XLE and 43 in the XSE.',
      },
      {
        question: 'How much is the delivery fee on a Camry?',
        answer: 'Toyota lists a delivery, processing and handling fee of $1,295, which is not included in the starting MSRPs. Tax, title, licence and dealer fees are additional.',
      },
      {
        question: 'Which Camry grade has the two-tone roof?',
        answer: 'Only the XSE, and only with Ocean Gem, Wind Chill Pearl, Heavy Metal or Supersonic Red. The rest of the range is single-colour.',
      },
      {
        question: 'What is the difference between the Camry XLE and XSE?',
        answer: 'They share the comfort equipment, including leather-trimmed seats and the 12.3-inch touchscreen. The XSE adds a sport finish and is the only grade with the two-tone roof option; it is $1,200 more than the XLE.',
      },
    ],
    links: [
      {
        label: 'Toyota Corolla spec sheet',
        href: '/quick-look/toyota-corolla-2026',
        description: 'The smaller sedan in the same family, for buyers who do not need Camry space.',
      },
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The SUV alternative: more cargo space, but it gives up the sedan’s economy.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'hyundai-tucson-2026': {
    productName: 'Hyundai Tucson',
    heading: '2026 Hyundai Tucson: trims, hybrid specs and buying guide',
    lead: 'The 2026 Hyundai Tucson is a five-seat compact SUV sold in the US with a 187 hp 2.5L petrol engine or a 231 hp turbo hybrid, in front- or all-wheel drive, across six petrol trims and five hybrid trims. It suits buyers who want a hybrid with real power and a straightforward trim ladder rather than a plug-in.',
    overview: [
      'The Tucson is effectively two ranges in one body. The petrol cars use a 2.5-litre four-cylinder with 187 hp and 178 lb-ft through an eight-speed automatic. The hybrids use a 1.6-litre turbo four with an electric motor for 231 hp and 271 lb-ft, through a six-speed automatic rather than a continuously variable transmission. That last detail matters: the hybrid changes gear like a conventional car, which is the single biggest difference you will notice on a test drive against most hybrid rivals.',
      'The two ranges also have different trim names, and this is where buyers get confused. The petrol range runs SE, SEL, SEL Plus, XRT, SEL Premium and Limited. The hybrid range runs SE, SEL, SEL Convenience, Limited and Night. “SEL Plus” is a petrol trim and “SEL Convenience” is a hybrid trim; they are not the same car and they are not priced as equivalents.',
      'Economy splits the decision cleanly. The front-wheel-drive petrol Tucson is rated 28 mpg combined, the all-wheel-drive petrol 26. The hybrid SE and SEL with front-wheel drive are rated 38 combined, the hybrid SE with all-wheel drive 38, and the three all-wheel-drive hybrids from SEL Convenience up 36. So the hybrid is worth roughly ten mpg combined over the petrol car — a real saving, but not the kind of number that pays back a large price gap quickly.',
      'Everything here comes from Hyundai’s own 2026 Tucson and Tucson Hybrid pages and comparison tables plus fueleconomy.gov’s records for the same model year, read on November 24, 2026. Where Hyundai does not publish a figure — the exact freight charge, for instance — it is missing rather than estimated, and the all-wheel-drive prices that Hyundai’s own 2026 pricing sheet does publish are all on this page.',
    ],
    priceSection: {
      heading: '2026 Tucson prices, front- and all-wheel drive',
      paragraphs: [
        'Hyundai lists the petrol SE at $29,700, the SEL at $31,050, the SEL Plus at $31,550, the XRT at $33,725, the SEL Premium at $34,050 and the Limited at $39,675. The hybrid SE is $31,300, the hybrid SEL $32,750, the hybrid SEL Convenience $35,250, the hybrid Limited $42,425 and the hybrid Night $42,925.',
        'The striking number in that list is the hybrid SE at $31,300 against the petrol SE at $29,700: $1,600 buys the more powerful, much more economical powertrain. That is one of the smallest hybrid premiums in the class, and it is the reason the hybrid SE is the trim most buyers should be looking at rather than the petrol SEL.',
        'Those are the front-wheel-drive figures. Hyundai’s 2026 Tucson pricing sheet, effective July 29, 2026, prices HTRAC all-wheel drive at $1,500 on every trim that offers it: the petrol SE at $31,200, SEL at $32,550, SEL Plus at $33,050, XRT at $35,225, SEL Premium at $35,550 and Limited at $41,175, and the hybrid SE at $32,800 and hybrid SEL at $34,250. The three top hybrids are all-wheel drive only, so their prices already include it.',
        'One figure is still missing, and it is the one you will be asked for at a dealer: freight. Hyundai states that its MSRPs exclude freight, tax, title and licence fees but does not publish an exact freight amount on the pages used here; it says freight varies by dealer. That number is real and negotiable at the dealer level, which is exactly why it is left out here instead of guessed.',
        'What is published is which hybrids are all-wheel drive only. The SEL Convenience, Limited and Night come with all-wheel drive as standard, which is why their starting prices look high against the front-wheel-drive hybrid SEL. A hybrid SEL Convenience is not simply a better-equipped SEL; it is a different drivetrain as well, and that is most of the $2,500 gap.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Eleven: six petrol (SE, SEL, SEL Plus, XRT, SEL Premium, Limited) and five hybrid (SE, SEL, SEL Convenience, Limited, Night)' },
      { term: 'Petrol engine', detail: '2.5L four-cylinder, 187 hp and 178 lb-ft, eight-speed automatic' },
      { term: 'Hybrid engine', detail: '1.6L turbo four plus an electric motor, 231 hp and 271 lb-ft, six-speed automatic' },
      { term: 'Economy', detail: '28 mpg combined petrol FWD, 26 petrol AWD, 38 hybrid SE and SEL FWD, 36 other hybrids' },
      { term: 'Cargo', detail: '38.7 cu ft behind the rear seats, 74.8 cu ft with them folded, in petrol models' },
      { term: 'All-wheel drive', detail: 'Optional on petrol and on hybrid SE and SEL; standard on SEL Convenience, Limited and Night' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'A hybrid that shifts like a normal car',
        body: 'Hyundai uses a conventional six-speed automatic in the Tucson hybrid instead of the continuously variable transmission most hybrids rely on. The result is a car that holds a gear, drops a gear under acceleration and sounds like a petrol car rather than a motorboat. It also has paddle shifters, with regenerative braking adjustable through them. The system output is 231 hp and 271 lb-ft from a 1.6-litre turbo four and a 64 kW electric motor, fed by a 1.49 kWh battery — small, because this is a self-charging hybrid rather than a plug-in.',
      },
      {
        heading: 'Key features explained',
        title: 'The ten mpg question',
        body: 'The petrol Tucson is rated 28 mpg combined with front-wheel drive; the hybrid SE and SEL are rated 38. Over 12,000 miles a year at $3.50 a gallon, that gap is roughly $440 a year in fuel. The hybrid SE costs $1,600 more than the petrol SE, so on fuel alone the payback is under four years — before counting the extra power, which is the bigger part of the argument. If you keep the car five years or more, the hybrid is the cheaper car to own as well as the quicker one.',
      },
      {
        heading: 'Key features explained',
        title: 'SEL Plus and SEL Convenience are not the same trim',
        body: 'This is the mistake buyers make when they compare a petrol Tucson with a hybrid one. The petrol SEL Plus is the third petrol trim, priced at $31,550. The hybrid SEL Convenience is the third hybrid trim, priced at $35,250, and it comes with all-wheel drive as standard where the SEL Plus is front-wheel drive. They are different cars at different price points with similar-sounding names, and no comparison that lines them up as equivalents is telling you anything useful.',
      },
      {
        heading: 'Key features explained',
        title: 'Cargo space that stays the same',
        body: 'Hyundai quotes 38.7 cubic feet behind the rear seats and 74.8 cubic feet with them folded in the petrol Tucson. That is a usefully large boot for the class — more than some rivals that look bigger from outside — and the hybrid keeps the same body, so the shape does not change. What the hybrid does not offer is a plug: it charges itself from the engine and from braking, so there is no electric-only range figure and no cable to plug in.',
      },
      {
        heading: 'Key features explained',
        title: 'HTRAC all-wheel drive, and when it is standard',
        body: 'Hyundai’s HTRAC all-wheel drive is optional on the petrol trims and on the hybrid SE and SEL, and standard on the hybrid SEL Convenience, Limited and Night. Hyundai’s 2026 pricing sheet puts it at $1,500 on every trim that offers it, so the petrol SEL moves from $31,050 to $32,550 and the hybrid SEL from $32,750 to $34,250. The economy cost is published too: all-wheel drive drops the petrol car from 28 to 26 mpg combined, while the hybrid SE is rated 38 mpg combined with all-wheel drive — the same figure as the front-wheel-drive car, which is unusual in this class.',
      },
    ],
    deepDive: [
      {
        heading: 'Every 2026 Tucson trim, side by side',
        paragraphs: [
          'The petrol and hybrid ladders are listed separately because they are priced separately. The economy column shows why the hybrid is the default recommendation for most buyers.',
        ],
        table: {
          head: ['Trim', 'Starting MSRP', 'Drivetrain', 'Combined mpg'],
          rows: [
            ['SE (petrol)', '$29,700', 'FWD, AWD optional', '28'],
            ['SEL (petrol)', '$31,050', 'FWD, AWD optional', '28'],
            ['SEL Plus (petrol)', '$31,550', 'FWD, AWD optional', '28'],
            ['XRT (petrol)', '$33,725', 'FWD, AWD optional', '28'],
            ['SEL Premium (petrol)', '$34,050', 'FWD, AWD optional', '28'],
            ['Limited (petrol)', '$39,675', 'FWD, AWD optional', '28'],
            ['Hybrid SE', '$31,300', 'FWD, AWD optional', '38'],
            ['Hybrid SEL', '$32,750', 'FWD, AWD optional', '38'],
            ['Hybrid SEL Convenience', '$35,250', 'AWD standard', '36'],
            ['Hybrid Limited', '$42,425', 'AWD standard', '36'],
            ['Hybrid Night', '$42,925', 'AWD standard', '36'],
          ],
        },
      },
      {
        heading: 'Tucson against the compact SUV class',
        paragraphs: [
          'The comparison buyers actually make is the Tucson hybrid against the Honda CR-V hybrid and the Toyota RAV4 hybrid. The CR-V hybrid makes 204 hp and is rated 40 mpg combined with front-wheel drive; the Tucson hybrid makes 231 hp and is rated 38. The Tucson is the more powerful car and the CR-V is the more economical one, and the CR-V is also the roomier of the two behind the second row on Honda’s own figures. The RAV4 spec sheet is the other side of that argument, with a plug-in option the Tucson does not offer.',
          'Where the Tucson wins is price at the bottom of the hybrid range and the conventional automatic. A hybrid SE at $31,300 with 231 hp is a lot of car for the money, and the six-speed makes it feel more ordinary — in a good way — than a CVT hybrid. If you dislike the way CVT hybrids sound under acceleration, that is reason enough to test the Tucson first.',
          'What the Tucson does not offer is a plug-in hybrid in this US range on the pages used here. If electric-only commuting matters, the Tucson is not the car; if you want a hybrid that never needs a cable, it is one of the strongest value picks in the class.',
        ],
      },
      {
        heading: 'How to read a Tucson window sticker',
        paragraphs: [
          'The Tucson is one of the few cars where the trim name on the sticker tells you less than you would expect. Start with the powertrain: the petrol car has a 2.5L engine and an eight-speed automatic, the hybrid a 1.6L turbo and a six-speed. If the listing does not say which, the drivetrain and the gearbox are the fastest way to tell.',
          'Then read the drivetrain line. On a petrol Tucson, front-wheel drive is the default and HTRAC all-wheel drive is an option, so an all-wheel-drive car should be identifiable from the sticker or the badging. On a hybrid, the SE and SEL can be front- or all-wheel drive while the SEL Convenience, Limited and Night are all-wheel drive only — which means an all-wheel-drive hybrid SE is a real and quite rare combination worth checking for if that is what you want.',
          'Then check the trim name letter by letter. SEL Plus is petrol; SEL Convenience is hybrid. An advert that mixes them up is not necessarily dishonest, but it does mean the price you were quoted may belong to a different car. Ask for the VIN and the window sticker rather than the advert headline, and compare the trim name against Hyundai’s own list.',
          'Finally, ask for the freight charge in writing. Hyundai states that its MSRPs exclude it and says the amount varies by dealer, so it is the one line on the invoice that no published figure on this page can predict. Getting it in writing before you discuss the trade-in keeps it from being absorbed into the monthly payment where you cannot see it.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Tucson suits',
      should: [
        'You want a hybrid compact SUV with more power than the class norm.',
        'You dislike the sound of a CVT hybrid and want a conventional automatic.',
        'You want the option of front-wheel drive on a hybrid, which several rivals do not offer.',
        'You want a five-seat family SUV with a large boot and no charging cable.',
        'You want the hybrid premium to be small enough to pay back in a few years.',
      ],
      skip: [
        'You want a plug-in hybrid with electric-only range: the Tucson range here is a self-charging hybrid.',
        'You need the lowest possible fuel bill: the CR-V hybrid is rated higher on combined mpg.',
        'You want more boot space above all else: compare the CR-V before deciding.',
        'You want maximum off-road ability: the Tucson is a road-biased SUV with all-wheel drive, not a trail vehicle.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        '231 hp from the hybrid, more than most rivals',
        '38 mpg combined in the hybrid SE and SEL',
        'A conventional six-speed automatic instead of a CVT',
        'Small $1,600 hybrid premium over the petrol SE',
        '38.7 cu ft of cargo behind the rear seats',
      ],
      cons: [
        'Hyundai does not publish an exact freight figure; it says the amount varies by dealer',
        'The petrol and hybrid ranges use confusingly similar trim names',
        'The three top hybrids are all-wheel drive only, which pushes their prices up',
        'No plug-in hybrid option in this range',
      ],
    },
    buyingTips: {
      heading: 'Picking a Tucson trim',
      paragraphs: [
        'Compare the hybrid SE with the petrol SEL first. They are $250 apart, and for that the hybrid SE gives you 44 more horsepower, ten mpg combined and the same body. Unless you specifically want the SEL’s extra equipment and are willing to pay more for it, the hybrid SE is the value pick in the entire range and the one to test drive first.',
        'If you want all-wheel drive, the arithmetic changes but the answer does not. A hybrid SE with all-wheel drive is $32,800 and the SEL Convenience is $35,250, so the step up is $2,450 for the extra equipment that trim carries, on the same all-wheel-drive system but with a 36 mpg combined rating against the SE’s 38. The SE with all-wheel drive is still the value pick; the SEL Convenience is the one to choose if you want the equipment and would have added all-wheel drive anyway.',
        'Finally, check the trim name on the window sticker rather than the advert. A listing that says “SEL Convenience” and a listing that says “SEL Plus” are selling different cars at different prices, and the mistake is common enough that it is worth reading the sticker twice.',
      ],
    },
    faqs: [
      {
        question: 'Is the 2026 Tucson hybrid all-wheel drive?',
        answer: 'It depends on the trim. All-wheel drive is optional on the hybrid SE and SEL and standard on the hybrid SEL Convenience, Limited and Night. The SE and SEL can be ordered with front-wheel drive.',
      },
      {
        question: 'How much horsepower does the 2026 Tucson hybrid have?',
        answer: 'Hyundai rates the hybrid system at 231 hp and 271 lb-ft, from a 1.6-litre turbo four-cylinder and a 64 kW electric motor, through a six-speed automatic.',
      },
      {
        question: 'What mpg does the 2026 Tucson get?',
        answer: 'The petrol Tucson is rated 28 mpg combined with front-wheel drive and 26 with all-wheel drive. The hybrid SE and SEL with front-wheel drive are rated 38 combined, the hybrid SE with all-wheel drive 38, and the other all-wheel-drive hybrids 36.',
      },
      {
        question: 'Does the Tucson have a plug-in hybrid?',
        answer: 'The range described here is the petrol and self-charging hybrid Tucson. There is no plug-in version in the trims and prices on this page, so no electric-only range figure is given.',
      },
      {
        question: 'What is the difference between the Tucson SEL Plus and SEL Convenience?',
        answer: 'The SEL Plus is a petrol trim priced at $31,550 with front-wheel drive standard. The SEL Convenience is a hybrid trim priced at $35,250 with all-wheel drive standard. They are different cars with similar names.',
      },
      {
        question: 'How big is the Tucson boot?',
        answer: 'Hyundai quotes 38.7 cubic feet behind the rear seats and 74.8 cubic feet with the rear seats folded in petrol models.',
      },
      {
        question: 'Is the Tucson hybrid worth the extra cost?',
        answer: 'The hybrid SE costs $1,600 more than the petrol SE and is rated 38 mpg combined against 28. It also makes 231 hp against 187. On fuel alone the gap pays back in under four years at 12,000 miles a year, before counting the extra power.',
      },
    ],
    links: [
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The roomier hybrid alternative, rated 40 mpg combined with front-wheel drive.',
      },
      {
        label: 'Toyota RAV4 spec sheet',
        href: '/quick-look/toyota-rav4-2026',
        description: 'The rival that offers a plug-in hybrid, which the Tucson range does not.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'kia-sportage-2026': {
    productName: 'Kia Sportage',
    heading: '2026 Kia Sportage: trims, specs and buying guide',
    lead: 'The 2026 Kia Sportage is a five-seat compact SUV sold in the US in six trims on a 187 hp 2.5L petrol engine, with front- or all-wheel drive and two trims that come only with all-wheel drive. It suits buyers who want a simple petrol SUV with a wide trim choice and no hybrid complexity.',
    overview: [
      'The Sportage line-up is refreshingly simple to understand. One engine — a 2.5-litre four-cylinder rated at 187 hp — one gearbox, an eight-speed automatic, and six trims. Four of them can be ordered with front- or all-wheel drive; the X-Line and X-Pro Prestige come only with all-wheel drive. There is no hybrid, no plug-in and no engine upgrade to weigh up on this page.',
      'That simplicity has a cost, and it is fuel. The front-wheel-drive Sportage is rated 28 mpg combined, all-wheel drive drops it to 26, and the two all-wheel-drive-only trims drop further: the X-Line to 26 and the X-Pro Prestige to 24. If economy is high on your list, the front-wheel-drive LX, EX, SX or SX Prestige is the car to have, and the X-Pro Prestige is the one to avoid.',
      'The trim ladder is also easy to read because it maps almost directly onto price. The LX starts the range, the EX is the mid trim, the SX and SX Prestige are the upper trims, and the X-Line and X-Pro Prestige are the all-wheel-drive off-road-styled pair that sit at different points on the ladder rather than at the top of it. An X-Line at $33,090 is cheaper than an SX at $34,390, so the off-road trim is not automatically the expensive one.',
      'Everything here comes from Kia’s own 2026 Sportage comparison, trim specification and model-year pricing pages, read on November 24 and 25, 2026. Where Kia does not publish a figure — a consolidated paint list and a cargo volume, for instance — it is left out rather than estimated.',
    ],
    priceSection: {
      heading: '2026 Sportage prices, front- and all-wheel drive',
      paragraphs: [
        'Kia lists the LX at $28,790, the EX at $30,590, the X-Line at $33,090, the SX at $34,390, the SX Prestige at $36,390 and the X-Pro Prestige at $39,690. Those are starting MSRPs, and the order is not the order you would guess: the X-Line slots between the EX and the SX on price even though it is the off-road-styled trim.',
        'The destination and handling charge is $1,495, according to Kia’s 2026 Sportage model-year pricing table. Kia states that the starting MSRP excludes it, so add it to every figure on this page before you compare a Sportage with a rival whose price already includes delivery.',
        'All-wheel drive is $1,800 on the trims that offer it. Kia’s pricing table lists the LX at $30,590 with all-wheel drive, the EX at $32,390 and the SX Prestige at $38,190, and all three appear here alongside their front-wheel-drive versions. What the table does not list is an all-wheel-drive SX, so for 2026 the SX is front-wheel drive only — a gap in the middle of the range that matters if you wanted the upper-spec trim and the winter drivetrain together.',
        'The published figures also show how the off-road trims are priced. An X-Line at $33,090 is $700 above an all-wheel-drive EX at $32,390, and for that $700 you get the off-road styling and the equipment that comes with it, with the same all-wheel-drive system underneath. That is a much smaller gap than comparing the X-Line with the front-wheel-drive EX makes it look.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Six: LX, EX, SX, SX Prestige, X-Line and X-Pro Prestige' },
      { term: 'Engine', detail: '2.5L four-cylinder, 187 hp, with an eight-speed automatic' },
      { term: 'Economy', detail: '28 mpg combined with front-wheel drive, 26 with all-wheel drive, 24 in the X-Pro Prestige' },
      { term: 'All-wheel drive', detail: 'Optional at $1,800 on the LX, EX and SX Prestige; standard on the X-Line and X-Pro Prestige; the SX is front-wheel drive only' },
      { term: 'Seats', detail: 'Five' },
      { term: 'Cheapest trim', detail: 'LX at $28,790; the dearest is the X-Pro Prestige at $39,690' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'One engine, and what 187 hp means here',
        body: 'Every Sportage on this page uses the same 2.5-litre four-cylinder, rated at 187 hp, with an eight-speed automatic and regular unleaded. There is no turbo, no hybrid and no optional V6. That makes the car easy to shop but it also sets a ceiling: a fully loaded X-Pro Prestige has exactly the same power as a base LX, and the extra weight of all-wheel drive and equipment is working against the same 187 hp. If you want a quicker compact SUV, the Tucson hybrid on the same class with 231 hp is the obvious alternative, and its spec sheet is linked below.',
      },
      {
        heading: 'Key features explained',
        title: 'The all-wheel-drive ladder',
        body: 'Kia’s arrangement is simple but has a gap in it. The LX, EX and SX Prestige can be ordered with front- or all-wheel drive. The SX cannot: Kia’s 2026 pricing table lists an all-wheel-drive LX, EX, X-Line, SX Prestige and X-Pro Prestige, and no all-wheel-drive SX. The X-Line and X-Pro Prestige cannot be ordered with front-wheel drive at all. Buyers who want an off-road-styled Sportage therefore pay for all-wheel drive whether they need it or not, and a buyer who wants the SX trim and all-wheel drive has to move up to the SX Prestige.',
      },
      {
        heading: 'Key features explained',
        title: 'What the off-road trims cost at the pump',
        body: 'The economy figures follow the drivetrain almost exactly: 28 mpg combined with front-wheel drive, 26 with all-wheel drive in the volume trims and in the X-Line, and 24 in the X-Pro Prestige. The X-Pro Prestige’s extra two mpg penalty over the X-Line is the largest single economy drop in the range, and it is the trim to avoid if you do a high annual mileage in mixed driving. Over 15,000 miles a year the difference between 28 and 24 mpg combined is around 90 gallons, which is a real annual cost on top of the higher purchase figure.',
      },
      {
        heading: 'Key features explained',
        title: 'What this page can and cannot tell you',
        body: 'Kia’s comparison page publishes starting prices, the engine, the drivetrain options and the EPA combined figures by drivetrain. It does not publish a consolidated paint palette, a cargo volume, or an equipment matrix in the text used here. Rather than filling those gaps with numbers from another source or from a different model year, this page leaves them out. The practical consequence is that the Sportage spec sheet answers the price, engine, drivetrain and economy questions — the four that decide most purchases — and leaves trim equipment, colours and boot volume to the dealer or to Kia’s own build tool.',
      },
      {
        heading: 'Key features explained',
        title: 'Where the Sportage sits in the class',
        body: 'The Sportage is a mainstream compact SUV with a mainstream petrol engine, and it is priced to match: $28,790 for the LX undercuts most of the class at the bottom and the X-Pro Prestige at $39,690 is where the premium compact SUVs start. Its closest rival on this site is the Hyundai Tucson, which shares the class and offers both petrol and hybrid powertrains, and the Honda CR-V, which is the roomier and more economical hybrid option. The Sportage’s argument is price and simplicity: one engine, six trims, no decisions about batteries or charging.',
      },
    ],
    deepDive: [
      {
        heading: 'Every 2026 Sportage trim, side by side',
        paragraphs: [
          'The six trims in price order, with the drivetrain each one can be ordered with and the economy figure that follows from it.',
        ],
        table: {
          head: ['Trim', 'Starting MSRP', 'Drivetrain', 'Combined mpg'],
          rows: [
            ['LX', '$28,790 (AWD $30,590)', 'FWD or AWD', '28 / 26'],
            ['EX', '$30,590 (AWD $32,390)', 'FWD or AWD', '28 / 26'],
            ['X-Line', '$33,090', 'AWD only', '26'],
            ['SX', '$34,390', 'FWD only', '28'],
            ['SX Prestige', '$36,390 (AWD $38,190)', 'FWD or AWD', '28 / 26'],
            ['X-Pro Prestige', '$39,690', 'AWD only', '24'],
          ],
        },
      },
      {
        heading: 'How the Sportage compares with the Tucson and the CR-V',
        paragraphs: [
          'Against the Tucson, the Sportage gives up power and choice. The Tucson offers a 231 hp hybrid alongside its 187 hp petrol car and an equivalent spread of trims, and its hybrid is rated 38 mpg combined against the Sportage’s best of 28. The Sportage counters with a lower entry price — $28,790 against the Tucson’s $29,700 — and a simpler line-up. Buyers who want the cheapest compact SUV in this group will find the Sportage; buyers who want the lowest running costs will not.',
          'Against the CR-V, the gap is bigger. The CR-V’s hybrid is rated 40 mpg combined with front-wheel drive, and Honda quotes more cargo space behind the second row than most of the class. The Sportage has no hybrid answer to that at all. Where the Sportage makes sense is for a buyer who wants a petrol compact SUV, does around 10,000 miles a year, and would rather spend the difference on trim than on a hybrid system.',
          'None of that makes the Sportage a bad car — it makes it a traditional one. If your annual mileage is modest and you keep cars a long time, the simplicity of one engine and no battery pack has real value in servicing and resale terms, even if the fuel bills are higher month to month.',
        ],
      },
      {
        heading: 'What five years of fuel actually costs across the range',
        paragraphs: [
          'The gap between 28 and 24 mpg combined looks small on a spec sheet and is not small in a bank account. At 12,000 miles a year and $3.50 a gallon, a front-wheel-drive Sportage at 28 mpg uses about 429 gallons, or roughly $1,500 of fuel. An all-wheel-drive volume trim at 26 mpg uses about 462 gallons, or $1,615. The X-Pro Prestige at 24 mpg uses 500 gallons, or $1,750.',
          'Over five years that is $7,500 for the front-wheel-drive car, $8,075 for the all-wheel-drive volume trim and $8,750 for the X-Pro Prestige — before any change in fuel prices, which would widen every one of those figures proportionally. A $1,250 difference between the cheapest and thirstiest versions of the same car is worth knowing about when the trim you want happens to be the thirsty one.',
          'The arithmetic also shows why the front-wheel-drive volume trims are the value picks. The LX, EX, SX and SX Prestige at 28 mpg combined are cheaper to buy than the two off-road trims and cheaper to run, and the all-wheel-drive versions of those four trims cost only two mpg — around $115 a year at 12,000 miles — which is a far smaller penalty than the X-Pro Prestige’s four mpg against the front-wheel-drive cars.',
          'None of this is an argument against all-wheel drive. It is an argument for knowing what it costs. If you need traction on snow or a steep gravel driveway, the $1,600-odd over five years is money well spent. If you do not, the front-wheel-drive EX is both the cheaper car and the cheaper one to keep.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Sportage suits',
      should: [
        'You want a petrol compact SUV and are not shopping for a hybrid.',
        'You want a low entry price in the class: the LX starts at $28,790.',
        'You want a simple line-up with one engine and no battery decisions.',
        'You want all-wheel drive bundled with off-road styling in the X-Line.',
        'You do modest annual mileage, so the fuel economy gap matters less.',
      ],
      skip: [
        'You want the lowest running costs in the class: the CR-V and Tucson hybrids beat it clearly.',
        'You want more than 187 hp. Every Sportage has the same engine.',
        'You need a plug-in hybrid with electric-only range. There is none here.',
        'You want maximum economy in an off-road-styled car: both such trims are all-wheel drive only and the X-Pro Prestige is the thirstiest in the range.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Low entry price at $28,790 for the LX',
        'One simple engine and gearbox across the range',
        '28 mpg combined with front-wheel drive',
        'All-wheel drive at $1,800 on the three trims that offer it',
        'An off-road-styled trim at $33,090 that undercuts the SX',
      ],
      cons: [
        'No hybrid or plug-in option in this range',
        '187 hp in every trim, including the $39,690 one',
        'The SX cannot be ordered with all-wheel drive, so the upper trim and the winter drivetrain do not combine',
        'The X-Pro Prestige is rated 24 mpg combined',
      ],
    },
    buyingTips: {
      heading: 'Choosing a Sportage trim',
      paragraphs: [
        'The EX is the sensible centre of the range. It is $1,800 above the LX and $2,500 below the X-Line, and it can be ordered with front-wheel drive, which keeps both the price and the fuel bill down. If you do not need all-wheel drive or off-road styling, the EX is where the value is, and the SX and SX Prestige above it buy equipment rather than capability.',
        'If you want all-wheel drive, compare the all-wheel-drive EX at $32,390 with the X-Line at $33,090 rather than comparing the front-wheel-drive EX with the X-Line. The gap is $700, and it buys the off-road styling on top of the same all-wheel-drive system, which makes the X-Line the easier of the two to justify than the headline prices suggest. If you want the SX’s equipment and all-wheel drive together, the SX Prestige at $38,190 is the only version that offers both.',
        'Finally, be honest about your mileage before choosing a trim. The X-Pro Prestige at 24 mpg combined is a fine car for someone who drives 6,000 miles a year and wants the top trim; for someone driving 18,000 miles a year it is an expensive choice for two mpg less than an X-Line. Work out the annual fuel cost of both before you sit in either.',
      ],
    },
    faqs: [
      {
        question: 'How many trims does the 2026 Kia Sportage come in?',
        answer: 'Six: LX, EX, SX, SX Prestige, X-Line and X-Pro Prestige. Starting MSRPs run from $28,790 for the LX to $39,690 for the X-Pro Prestige.',
      },
      {
        question: 'Does the 2026 Sportage have a hybrid option?',
        answer: 'Not in the six trims and prices described on this page, which are all 2.5L petrol. This page does not list a hybrid Sportage, and no hybrid figures are given.',
      },
      {
        question: 'What mpg does the 2026 Sportage get?',
        answer: 'Kia rates the front-wheel-drive LX, EX, SX and SX Prestige at 28 mpg combined and the all-wheel-drive versions at 26. The X-Line is rated 26 and the X-Pro Prestige 24, both being all-wheel drive only.',
      },
      {
        question: 'Which Sportage trims are all-wheel drive only?',
        answer: 'The X-Line and the X-Pro Prestige. The LX, EX and SX Prestige can be ordered with either front- or all-wheel drive, and Kia’s pricing table lists no all-wheel-drive SX, so the SX is front-wheel drive only.',
      },
      {
        question: 'How much horsepower does the Sportage have?',
        answer: 'Every 2026 Sportage on this page uses a 2.5-litre four-cylinder rated at 187 hp with an eight-speed automatic. There is no more powerful engine option in the range.',
      },
      {
        question: 'How much is the destination charge on a Sportage?',
        answer: 'Kia’s 2026 Sportage pricing table lists a destination and handling charge of $1,495, which is excluded from every starting MSRP on this page. Tax, title and licence fees come on top of that.',
      },
      {
        question: 'Is the Sportage good value?',
        answer: 'At the bottom of the range, yes: the LX at $28,790 is one of the cheapest ways into a new compact SUV. At the top, the X-Pro Prestige at $39,690 is priced against premium compact SUVs while carrying the same 187 hp engine as the LX, so the value argument weakens considerably.',
      },
    ],
    links: [
      {
        label: 'Hyundai Tucson spec sheet',
        href: '/quick-look/hyundai-tucson-2026',
        description: 'The closest rival, with a 231 hp hybrid and a much lower fuel bill.',
      },
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The roomier hybrid option, rated 40 mpg combined with front-wheel drive.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'volkswagen-tiguan-2026': {
    productName: 'Volkswagen Tiguan',
    heading: '2026 Volkswagen Tiguan: trims, specs and buying guide',
    lead: 'The 2026 Volkswagen Tiguan is a five-seat compact SUV sold in the US in four trims on a 2.0L turbo engine, with front-wheel drive or 4MOTION all-wheel drive. It suits buyers who want a European-feeling compact SUV with a simple trim ladder and a choice of two power outputs.',
    overview: [
      'The Tiguan range is short: four trims, one engine family, and a drivetrain choice that changes with trim and with power. The S, SE and SE R-Line Black use the 2.0L turbo at 201 hp and can be ordered with front-wheel drive or 4MOTION all-wheel drive. The SEL R-Line Turbo uses the same engine at 268 hp and comes only with 4MOTION. That is the whole decision tree, and it is the reason this is one of the easiest compact SUVs to shop.',
      'Economy follows the drivetrain closely. The front-wheel-drive S is rated 29 mpg combined, the front-wheel-drive SE and SE R-Line Black 28, and every 4MOTION version 25, including the SEL R-Line Turbo. So the 4MOTION premium is not just a purchase-price premium: it costs three to four mpg combined for as long as you own the car.',
      'Prices are published in an unusually clean way. Volkswagen’s own 2026 Tiguan pricing sheet lists a figure for each trim in both drivetrains, so this page can price all seven configurations rather than a headline number and a note. The destination charge is published too, at $1,475.',
      'Everything here comes from Volkswagen of America’s 2026 Tiguan pricing sheet and press kit, read on November 24, 2026. What those two documents do not publish — a consolidated paint palette, for instance — is left out rather than filled in from a dealer site or a previous model year.',
    ],
    priceSection: {
      heading: '2026 Tiguan prices by trim and drivetrain',
      paragraphs: [
        'Volkswagen lists the S at $30,805 with front-wheel drive and $32,305 with 4MOTION; the SE at $33,605 and $35,105; the SE R-Line Black at $37,245 and $38,745; and the SEL R-Line Turbo at $43,085 with 4MOTION only. The 4MOTION premium is exactly $1,500 on each of the three trims that offer both drivetrains, which makes the comparison across the range unusually straightforward.',
        'The destination charge is $1,475 on top of every one of those figures, so a front-wheel-drive S is $32,280 before tax, title and dealer fees. That is worth remembering when you compare the Tiguan with a rival whose headline price already includes delivery: on this car the gap between the advertised and delivered figure is a fixed, published $1,475.',
        'The jump from the SE R-Line Black 4MOTION at $38,745 to the SEL R-Line Turbo at $43,085 is $4,340, and it buys two things at once: 67 more horsepower and the top trim’s equipment. It is the only place in the range where the engine changes, and it is the largest single step. Whether it is worth it depends entirely on whether you want 268 hp in a compact SUV.',
        'As with any Volkswagen, the transaction price at a dealer is not the sticker price. Manufacturer incentives, stock levels and finance offers move the real number, and the figures here are the published starting points rather than a prediction of what you will pay.',
      ],
    },
    keyFacts: [
      { term: 'Trims', detail: 'Four: S, SE, SE R-Line Black and SEL R-Line Turbo' },
      { term: 'Power', detail: '201 hp in the S, SE and SE R-Line Black; 268 hp in the SEL R-Line Turbo' },
      { term: 'Transmission', detail: 'Eight-speed automatic across the range' },
      { term: 'Drive', detail: 'Front-wheel drive or 4MOTION all-wheel drive on three trims; 4MOTION only on the SEL R-Line Turbo' },
      { term: 'Economy', detail: '29 mpg combined (S FWD), 28 (SE and SE R-Line Black FWD), 25 (all 4MOTION versions)' },
      { term: 'Destination charge', detail: '$1,475, on top of every starting MSRP' },
      { term: 'Seats', detail: 'Five' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Same engine, two outputs',
        body: 'The 2.0L turbo four is fitted to every Tiguan, but Volkswagen tunes it to 201 hp in the S, SE and SE R-Line Black and to 268 hp in the SEL R-Line Turbo. That is a large gap for the same displacement — 67 hp, or a third more — and it is the difference between a competent family SUV and a quick one. Volkswagen pairs the engine with an eight-speed automatic in every trim, and because the high-output engine is 4MOTION only, the quickest Tiguan is also the one with the lowest economy rating in the range at 25 mpg combined.',
      },
      {
        heading: 'Key features explained',
        title: 'The $1,500 all-wheel-drive decision',
        body: 'Volkswagen prices 4MOTION at exactly $1,500 on the S, SE and SE R-Line Black, which is one of the cleanest all-wheel-drive premiums in the class. It costs that money once and three to four mpg combined forever: a front-wheel-drive S is rated 29 mpg combined and a 4MOTION S 25. At 12,000 miles a year that is roughly 66 gallons a year, so the fuel cost of all-wheel drive is a few hundred dollars annually on top of the purchase premium. If you live where winter tyres and all-wheel drive make a real difference, that is easy to justify; if you do not, the front-wheel-drive car is cheaper to buy and cheaper to run.',
      },
      {
        heading: 'Key features explained',
        title: 'Where the R-Line Black sits',
        body: 'The SE R-Line Black is not the top of the range and it is not an off-road trim. It sits between the SE and the SEL R-Line Turbo in both price and equipment, at $37,245 with front-wheel drive and $38,745 with 4MOTION, and it keeps the 201 hp engine. Buyers who want the R-Line look without paying for 268 hp are the audience for this trim, and it is the last point in the range where you can still choose front-wheel drive.',
      },
      {
        heading: 'Key features explained',
        title: 'What the published documents do not tell you',
        body: 'Volkswagen’s pricing sheet does the pricing job well, but it does not list a consolidated paint palette, and neither does the press kit used here. Rather than borrow a colour list from a dealer site or an earlier model year, this page gives none. The same applies to trim-by-trim equipment detail: the pricing sheet names the trims and the outputs, not the full feature matrix. For colours and the exact equipment list, build the car on vw.com or read the window sticker — those are the two sources that are guaranteed to match the car in front of you.',
      },
      {
        heading: 'Key features explained',
        title: 'How the Tiguan compares in the class',
        body: 'The Tiguan’s most direct rivals on this site are the Honda CR-V and the Hyundai Tucson. Both offer hybrids; the Tiguan does not, so its argument has to be made on price, the two-output engine range and the way it drives. A front-wheel-drive S at $30,805 undercuts the CR-V’s front-wheel-drive LX at $30,920 by a small margin and the Tucson SE at $29,700 is cheaper still. What the Tiguan offers that neither does on these pages is a 268 hp option in a compact SUV, and that is a narrow but real advantage for buyers who want performance without moving up a class.',
      },
    ],
    deepDive: [
      {
        heading: 'Every 2026 Tiguan configuration, side by side',
        paragraphs: [
          'Seven configurations, because Volkswagen publishes both the front-wheel-drive and 4MOTION price for three of the four trims. The economy column follows the drivetrain rather than the trim.',
        ],
        table: {
          head: ['Trim', 'Starting MSRP', 'Drivetrain', 'Power', 'Combined mpg'],
          rows: [
            ['S', '$30,805', 'FWD', '201 hp', '29'],
            ['S 4MOTION', '$32,305', 'AWD', '201 hp', '25'],
            ['SE', '$33,605', 'FWD', '201 hp', '28'],
            ['SE 4MOTION', '$35,105', 'AWD', '201 hp', '25'],
            ['SE R-Line Black', '$37,245', 'FWD', '201 hp', '28'],
            ['SE R-Line Black 4MOTION', '$38,745', 'AWD', '201 hp', '25'],
            ['SEL R-Line Turbo', '$43,085', 'AWD', '268 hp', '25'],
          ],
        },
      },
      {
        heading: 'Is the SEL R-Line Turbo worth $4,340 more than the SE R-Line Black 4MOTION?',
        paragraphs: [
          'On paper, yes, if you want the power. The SEL R-Line Turbo is the only Tiguan with 268 hp, and it is the only way to get that engine at all. The SE R-Line Black 4MOTION at $38,745 and the SEL R-Line Turbo at $43,085 are otherwise both all-wheel-drive cars with the same eight-speed automatic and the same 25 mpg combined rating, so the extra money is buying the engine and the top trim’s equipment rather than any capability.',
          'If you do not need 268 hp, the front-wheel-drive SE R-Line Black at $37,245 is the better value in the upper half of the range: same look, same 201 hp engine as the cheaper trims, and 28 mpg combined instead of 25. The SEL R-Line Turbo only makes sense for a buyer who specifically wants the quickest Tiguan and is willing to pay the fuel penalty that comes with it.',
          'One caution on the numbers: Volkswagen’s published figures are the manufacturer’s own, and this page has not measured acceleration, fuel economy or anything else. Treat the power and mpg columns as the specification they are, not as a road test result.',
        ],
      },
      {
        heading: 'What to check on a Tiguan test drive',
        paragraphs: [
          'Drive the 201 hp car first. Most buyers will find it adequate for a five-seat family SUV, and if you never drive the 268 hp version you will not spend the rest of the ownership wondering whether you should have. If you do drive the SEL R-Line Turbo, drive the 201 hp car immediately afterwards on the same route: the difference is real, but so is the $4,340 and the three mpg, and only you can decide whether the 67 hp is worth both.',
          'Second, drive the drivetrain you are actually going to buy. A front-wheel-drive Tiguan and a 4MOTION one do not feel identical, and the difference in steering weight and grip is something you notice in a car park as much as on a wet road. Dealers rarely have both in the same trim, so ask to drive one of each rather than assuming they behave the same.',
          'Third, check the gearbox at low speed. The eight-speed automatic is used across the range, and the thing to test is how it behaves in stop-start traffic and on a light throttle, which is where most owners spend most of their time. A dual-clutch it is not, so it should be smooth — but test it in the conditions you drive in, not on a dealer’s dual carriageway route.',
          'Finally, take the window sticker with you. The published $1,475 destination charge applies to every Tiguan, but the equipment list and the paint choice do not appear in one published place, so the sticker is the only document that tells you what the car in front of you actually has. Compare it with the build printout from vw.com line by line before you discuss a number.',
        ],
      },
    ],
    buyers: {
      heading: 'Who the 2026 Tiguan suits',
      should: [
        'You want a compact SUV with a simple four-trim line-up and published prices for both drivetrains.',
        'You want front-wheel drive available on most of the range, not just the base car.',
        'You want a 268 hp option in this class, which most rivals do not offer.',
        'You want an all-wheel-drive premium that is a clean, published $1,500.',
        'You want a five-seat SUV and do not need a hybrid.',
      ],
      skip: [
        'You want a hybrid: there is none in the 2026 Tiguan range on this page.',
        'You want the lowest running costs in the class: a hybrid CR-V or Tucson will beat it.',
        'You want maximum cargo space: compare the CR-V before deciding.',
        'You need a third row of seats. The Tiguan seats five.',
      ],
    },
    pros: {
      heading: 'Pros and cons',
      pros: [
        'Published prices for every trim in both drivetrains',
        'A clean $1,500 4MOTION premium across three trims',
        '29 mpg combined in the front-wheel-drive S',
        '268 hp available in the SEL R-Line Turbo',
        'A short, easy-to-understand four-trim range',
      ],
      cons: [
        'No hybrid option anywhere in the range',
        '4MOTION costs three to four mpg combined',
        'The 268 hp engine is tied to the most expensive trim and to all-wheel drive',
        'Volkswagen’s published documents used here list no consolidated paint palette',
      ],
    },
    buyingTips: {
      heading: 'Choosing a Tiguan trim',
      paragraphs: [
        'Decide on the drivetrain first, because it is the only decision that changes both the price and the running cost. If you do not need all-wheel drive, the front-wheel-drive SE at $33,605 is the value pick: it is $2,800 above the S and $3,640 below the front-wheel-drive SE R-Line Black, and it keeps the 28 mpg combined rating. If you do need all-wheel drive, the same logic gives you the SE 4MOTION at $35,105.',
        'Then decide whether you want the engine or the look. The SE R-Line Black buys styling at 201 hp; the SEL R-Line Turbo buys 268 hp and the top trim. There is no trim that gives you both cheaply, and the $4,340 between them is the single biggest decision in the range. Test drive the 201 hp car first: if it feels adequate, the SEL R-Line Turbo’s premium is hard to justify for a family SUV.',
        'Finally, check the destination charge and the equipment list on the actual car. The $1,475 destination figure applies to every Tiguan, but equipment varies by trim in ways Volkswagen’s pricing sheet does not spell out, and the paint choices are not published in one place. Build the exact car on vw.com and compare that printout with the window sticker before you agree a number.',
      ],
    },
    faqs: [
      {
        question: 'How many trims does the 2026 Volkswagen Tiguan come in?',
        answer: 'Four: S, SE, SE R-Line Black and SEL R-Line Turbo. With front- and all-wheel drive that makes seven priced configurations, from $30,805 for the front-wheel-drive S to $43,085 for the SEL R-Line Turbo.',
      },
      {
        question: 'How much horsepower does the 2026 Tiguan have?',
        answer: '201 hp in the S, SE and SE R-Line Black, and 268 hp in the SEL R-Line Turbo. Every version uses a 2.0L turbo four-cylinder and an eight-speed automatic.',
      },
      {
        question: 'What mpg does the 2026 Tiguan get?',
        answer: 'The front-wheel-drive S is rated 29 mpg combined, the front-wheel-drive SE and SE R-Line Black 28, and every 4MOTION version 25, including the SEL R-Line Turbo.',
      },
      {
        question: 'How much does 4MOTION all-wheel drive cost on a Tiguan?',
        answer: 'Volkswagen lists a $1,500 premium on each of the three trims that offer both drivetrains: S, SE and SE R-Line Black. The SEL R-Line Turbo comes only with 4MOTION.',
      },
      {
        question: 'Is the Tiguan available as a hybrid?',
        answer: 'Not in the 2026 range described on this page, which is 2.0L turbo petrol only. No hybrid figures are given here.',
      },
      {
        question: 'How much is the destination charge on a Tiguan?',
        answer: 'Volkswagen lists a $1,475 destination charge, which is not included in its starting MSRPs. Tax, title and dealer fees are additional.',
      },
      {
        question: 'Which Tiguan trim is the best value?',
        answer: 'For most buyers the front-wheel-drive SE at $33,605 is the sensible point: it keeps the 28 mpg combined rating and sits between the base S and the more expensive R-Line trims. The SEL R-Line Turbo is only worth its $4,340 premium if you specifically want 268 hp.',
      },
    ],
    links: [
      {
        label: 'Honda CR-V spec sheet',
        href: '/quick-look/honda-crv-2026',
        description: 'The hybrid alternative with more cargo space, if running costs matter more than power.',
      },
      {
        label: 'Hyundai Tucson spec sheet',
        href: '/quick-look/hyundai-tucson-2026',
        description: 'The other hybrid compact SUV in this class, with 231 hp and 38 mpg combined.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every car and gadget spec sheet in the Quick Look section.',
      },
    ],
  },

  'apple-airpods-max-2': {
    productName: 'AirPods Max 2',
    heading: 'Apple AirPods Max 2 specs, features and buying guide',
    lead: 'The Apple AirPods Max 2 is an over-ear wireless headphone with an H2 chip in each ear cup, up to 1.5x more Active Noise Cancellation than the generation before it, and lossless audio over USB-C. It suits people already inside Apple’s ecosystem who want a full-size pair for flights, open-plan offices and desk listening, and who accept the weight that comes with an aluminium and mesh build.',
    overview: [
      'Apple announced AirPods Max 2 on March 16, 2026, with orders opening March 25 and stock following in early April. The design is the one Apple has used since the first AirPods Max — a stainless-steel frame, aluminium ear cups, a knit-mesh canopy and magnetic cushions — and the change is inside: two H2 chips, a new set of features that only exist in Apple’s software, and USB-C instead of Lightning.',
      'The headline claims are specific. Apple says the noise cancellation is up to 1.5x more effective than the previous generation, and that Transparency mode is more natural thanks to a new digital signal processing algorithm written for the H2 chip and the microphone array. Both are Apple’s own statements about its own product; this page has not measured them.',
      'Two numbers shape daily use more than anything else on the specification sheet. The headphones weigh 386.2 g with the cushions fitted, which is heavy for an over-ear model, and Apple rates listening at up to 20 hours with Active Noise Cancellation on. Everything below is Apple’s published data. We have not tested this product, and no review unit was supplied for this page.',
    ],
    priceSection: {
      heading: 'What to check before you buy the AirPods Max 2',
      paragraphs: [
        'The figure in the price box above is Apple’s own US store price, read on the date printed beside it. Apple sells all five colours at one price, so the colour you pick does not change the figure. Amazon listings move on their own schedule, which is why the button on this page states where it goes instead of promising a number.',
        'Check that the listing is the second-generation model. They share a silhouette, and the tell is in the specification: an H2 chip in each ear cup, Adaptive Audio, Conversation Awareness, Live Translation, lossless audio over USB-C and a USB-C charge cable in the box. A first-generation pair has none of those features and charges over Lightning.',
        'Check the seller and the box contents as well. Apple ships AirPods Max 2 with the Smart Case, a USB-C Charge Cable and documentation; a listing that shows a different case or an extra cable is describing a bundle rather than Apple’s own package.',
      ],
    },
    keyFacts: [
      { term: 'Chip', detail: 'Apple H2 headphone chip in each ear cup' },
        { term: 'Microphones', detail: 'Nine: eight for Active Noise Cancellation, three for voice pickup' },
        { term: 'Listening time', detail: 'Up to 20 hours with Active Noise Cancellation on' },
        { term: 'Quick charge', detail: '5 minutes for around 1.5 hours of listening' },
        { term: 'Weight', detail: '386.2 g with cushions; Smart Case 134.5 g' },
        { term: 'Dimensions', detail: '168.6 x 83.4 x 187.3 mm, including the cushions' },
      { term: 'Bluetooth', detail: 'Version 5.3' },
      { term: 'Charging and wired audio', detail: 'USB-C for both' },
    ],
    features: [
      {
        heading: 'Key features explained',
        title: 'Two H2 chips, one per ear cup',
        body: 'Apple puts an H2 headphone chip in each ear cup rather than a single processor in one side. The chip is what the computational audio runs on: Adaptive EQ, the cancellation and Transparency modes, and the spatial audio processing. It is also the reason several features on this page are Apple-device features rather than Bluetooth features — they are computed in the headphones but driven by the iPhone, iPad or Mac they are paired to.',
      },
      {
        heading: 'Key features explained',
        title: 'Cancellation, Transparency and Adaptive Audio',
        body: 'Three listening modes answer three different rooms. Active Noise Cancellation is for the plane and the open office; Transparency lets the room back in; Adaptive Audio mixes the two automatically as the surroundings change. Apple also lists Conversation Awareness, which lowers what is playing when you start speaking, and Loud Sound Reduction, which is about sudden loud sounds rather than steady noise.',
      },
      {
        heading: 'Key features explained',
        title: 'Lossless audio over USB-C',
        body: 'The USB-C port does more than charge. Apple lists Lossless Audio and ultra-low latency audio over USB-C, which makes the cable the wired path for anyone who wants the highest quality the headphones can take rather than the Bluetooth stream. It is also the only wired connection Apple documents: the specification page lists no analogue input.',
      },
      {
        heading: 'Key features explained',
        title: 'The Digital Crown and one mode button',
        body: 'Volume, play and pause, call answer and end, track skip, Siri and a camera remote all live on the Digital Crown, with a separate button for switching listening modes. There is no touch panel to learn and no app-only control for the basics, which matters on a plane where you are wearing gloves or half asleep.',
      },
    ],
    deepDive: [
      {
        heading: 'What 1.5x more cancellation actually refers to',
        paragraphs: [
          'The 1.5x figure is a comparison with the previous AirPods Max, not with other brands. Apple states it as “up to 1.5x more effective Active Noise Cancellation than the previous generation”, which means the largest improvement the company claims, measured under its own conditions. Read it as a description of the step from one generation to the next rather than a ranking of the category.',
          'The practical consequence is in the modes. Cancellation handles the steady low-frequency noise of engines and air conditioning; Transparency is for hearing announcements and ordering coffee; Adaptive Audio is the setting to leave on if you move between the two through a day. Conversation Awareness is the one that surprises people first — it reacts to your own voice, so a sentence to a colleague does not require reaching for a button.',
          'Apple describes the new Transparency algorithm as tuned for the H2 chip and the microphone array. Nine microphones feed the system in total: eight for Active Noise Cancellation and three for voice pickup, with two of the voice microphones shared with the cancellation array. That arrangement is why there is no boom arm and no visible microphone on the outside of the ear cup.',
        ],
      },
      {
        heading: 'Battery, charging and the Smart Case',
        paragraphs: [
          'Apple rates the battery at up to 20 hours of listening with Active Noise Cancellation enabled, and says five minutes of charge provides around 1.5 hours. Those are the only two battery figures on the specification page: it publishes no listening time with cancellation off, and no full-charge time. Anyone who needs a number for a long-haul flight should plan around the 20-hour rating rather than assume more.',
          'The Smart Case is part of the battery system rather than an accessory. Apple states that storage in the case preserves battery charge by putting the headphones into an ultra-low-power state, so the case matters for anyone who leaves the headphones on a desk between uses. It weighs 134.5 g on its own, which is worth knowing if you are counting grams in a carry-on.',
          'Charging is over USB-C, and the cable is in the box. Because the same port carries lossless audio, a single cable covers both jobs — the one thing to check is that the cable you use for audio supports data, since a charge-only cable will not carry the stream.',
        ],
      },
      {
        heading: 'Sound, spatial audio and recording',
        paragraphs: [
          'Apple lists an Apple-designed dynamic driver, a custom high dynamic range amplifier and Adaptive EQ, which adjusts the output to the fit of the cushions on your head. The specification page gives no driver diameter and no frequency response, so this page does not quote either: those numbers are not published for this model.',
          'Personalized Spatial Audio with dynamic head tracking is on the list, and it is a headphone feature that depends on the source device — Apple’s spatial audio works with supported content on Apple devices. Studio-quality audio recording is the other addition worth knowing about: Apple positions the headphones as a recording input for creators as well as a listening device, which is unusual in this category.',
        ],
      },
      {
        heading: 'Controls, Siri and Live Translation',
        paragraphs: [
          'The Digital Crown is a single physical control with several gestures: turn for volume, press once to play or pause, press once to answer a call or mute and unmute, press once for the camera remote, press twice to end a call or skip forward, press three times to skip back, and press and hold for Siri. A second button switches between listening modes. That is the whole physical interface, and it is the same idea Apple uses on the Apple Watch.',
          'Siri answers to “Siri” or “Hey Siri”, and Apple lists Siri Interactions alongside it, so the assistant can be used without reaching for a phone. Live Translation is the feature that gets the most attention: Apple describes it as translating in-person conversation, and its footnotes point to the device and language requirements, which is the part to check before buying for travel.',
          'The system requirements are current Apple operating systems: the latest iOS, iPadOS, watchOS, macOS, tvOS and visionOS depending on the device. Apple adds that the headphones can be used as ordinary Bluetooth headphones with Apple devices running earlier software and with non-Apple devices, but that functionality may be limited — which is the honest summary of what an Android phone gets from this pair.',
        ],
      },
      {
        heading: 'Weight, fit and the case for the gym',
        paragraphs: [
          'At 386.2 g, AirPods Max 2 is roughly 130 g heavier than the Sony WH-1000XM5 and about 120 g heavier than the Bose QuietComfort Ultra Headphones, using each maker’s own published weight. That is the trade for the aluminium ear cups and stainless-steel frame, and it is the number to think about if you wear headphones for six hours at a stretch rather than for a commute.',
          'The cushions are magnetic, and the canopy is knit mesh, which spreads the load across the top of the head rather than concentrating it on a band. Apple’s specification page lists no water- or sweat-resistance rating for this model, so there is nothing to back a claim about gym use or rain; treat it as an indoor and travel headphone.',
          'It also does not fold. Apple describes no folding step and ships the Smart Case, so the headphones travel flat in a case rather than collapsed into a bag pocket. That is the same shape of compromise as the first generation, and it is the reason the case is worth keeping track of.',
        ],
      },
      {
        heading: 'How the AirPods Max 2 compares',
        paragraphs: [
          'Two over-ear noise-cancelling headphones come up most often next to this one. Everything in the table is what each manufacturer publishes about its own product; none of it is a measurement taken here, and which one suits you depends on your phone, your ears and how you travel.',
        ],
        table: {
          head: ['Spec, as published', 'AirPods Max 2', 'Sony WH-1000XM5', 'Bose QC Ultra (2nd Gen)'],
          rows: [
            ['Weight', '386.2 g', 'Approx. 250 g', '0.583 lb (about 264 g)'],
            ['Listening time, cancellation on', 'Up to 20 h', 'Up to 30 h (AAC)', 'Up to 30 h; 23 h with Immersive Audio'],
            ['Quick charge', '5 min for around 1.5 h', '3 min for up to 1 h', '15 min for up to 3 h'],
            ['Connector', 'USB-C', 'USB Type-C', 'USB-C'],
            ['Bluetooth', 'Version 5.3', 'Version 5.2', 'Version 5.4'],
            ['Codecs named by the maker', 'None listed', 'SBC, AAC, LDAC', 'SBC, AAC, aptX Adaptive'],
            ['Devices at once', 'Not stated', 'Two (multipoint)', 'Two (multipoint)'],
            ['Carry case', 'Smart Case included', 'Carrying case included', 'Carry case included'],
          ],
        },
        subsections: [
          {
            heading: 'Against the Sony WH-1000XM5',
            paragraphs: [
              'Sony’s pair is the lighter of the two by a wide margin and the one that publishes longer battery figures, more codecs and an explicit two-device multipoint mode. The AirPods Max 2 answers with the H2 processing, lossless audio over USB-C, spatial audio with head tracking and the tightest integration with Apple devices. If you switch between an iPhone and a Mac all day, the Apple pair is built for that; if you want the longest possible listening time and the lightest case on your head, Sony’s numbers are better.',
            ],
          },
          {
            heading: 'Against the Bose QuietComfort Ultra Headphones (2nd Gen)',
            paragraphs: [
              'Bose lists a lower weight, longer battery life and aptX Adaptive support, and its Immersive Audio has its own battery figure. Apple’s advantages are the same ones it has against Sony: the Apple silicon inside, the ecosystem features and USB-C lossless. Neither page is a sound comparison, and this site does not publish one — the only honest advice is to try both if cancellation quality is the deciding factor.',
            ],
          },
        ],
      },
    ],
    buyers: {
      heading: 'Who the AirPods Max 2 is for',
      should: [
        'You own an iPhone, iPad or Mac and want headphones that switch cleanly between them.',
        'You want the strongest noise cancellation Apple sells in an over-ear model, with Transparency and Adaptive Audio for a day that changes rooms.',
        'You listen at a desk or on flights and want lossless audio over a cable without a separate DAC.',
        'You record audio and want a headphone that Apple lists as a studio-quality recording input.',
        'You prefer physical controls — a crown and a button — to a touch panel.',
      ],
      skip: [
        'You use Android: Apple states that functionality may be limited on non-Apple devices.',
        'Weight matters more than materials: at 386.2 g it is heavy for long sessions.',
        'You need water or sweat resistance — Apple lists no rating for this model.',
        'You want the longest battery life in the class; other makers publish higher figures.',
        'You need the headphones to fold into a small bag.',
      ],
    },
    pros: {
      heading: 'AirPods Max 2 pros and cons',
      pros: [
        'An H2 chip in each ear cup, with cancellation Apple rates at up to 1.5x the previous generation.',
        'Nine microphones, with eight dedicated to cancellation and three to voice pickup.',
        'Lossless audio and ultra-low latency over USB-C, with the cable in the box.',
        'Adaptive Audio, Conversation Awareness, Voice Isolation and Loud Sound Reduction.',
        'A physical Digital Crown and a listening mode button rather than a touch surface.',
        'The Smart Case holds charge in an ultra-low-power state between uses.',
      ],
      cons: [
        '386.2 g is heavy next to the 250 g Sony WH-1000XM5.',
        'Up to 20 hours with cancellation on is short for the class.',
        'Apple names no Bluetooth codecs, so there is no LDAC or aptX equivalent to point to.',
        'No water- or sweat-resistance rating is published.',
        'It does not fold, so it travels in its case.',
        'Several features depend on current Apple software, and Apple says non-Apple devices get limited functionality.',
      ],
    },
    buyingTips: {
      heading: 'Buying tips for the AirPods Max 2',
      paragraphs: [
        'Confirm the generation before anything else. The second-generation pair is the one with an H2 chip in each ear cup, Adaptive Audio, Live Translation and a USB-C port; the first-generation pair shares the shape but none of those. The port is the fastest check: USB-C on the newer model, Lightning on the older one.',
        'Decide on the colour for the colour’s sake, not the specification. Apple lists Midnight, Starlight, Blue, Purple and Orange, and the hardware inside is the same in every one. Apple’s own store is the place to see the shades accurately; the renders on this page are the supplied images, and the Silver one is not an Apple colourway.',
        'Check what the feature you care about needs. Live Translation, spatial audio and the Siri features all depend on the paired device and its software version, and Apple states that functionality may be limited on non-Apple hardware. If you are buying for one specific feature, confirm it works with your phone before ordering.',
        'Keep the Smart Case. It is not packaging: Apple uses it to put the headphones into the ultra-low-power state that preserves charge, and it is the only protection Apple ships for a 386.2 g pair of aluminium headphones.',
      ],
    },
    faqs: [
      {
        question: 'What is new in AirPods Max 2 compared with the first AirPods Max?',
        answer: 'Apple lists an H2 headphone chip in each ear cup, up to 1.5x more effective Active Noise Cancellation than the previous generation, Adaptive Audio, Conversation Awareness, Voice Isolation, Loud Sound Reduction, Live Translation, studio-quality audio recording, lossless audio over USB-C and USB-C charging. The aluminium ear cups, mesh canopy and magnetic cushions carry over.',
      },
      {
        question: 'How long does the AirPods Max 2 battery last?',
        answer: 'Apple rates it at up to 20 hours of listening with Active Noise Cancellation enabled, and says five minutes of charging provides around 1.5 hours of listening. The specification page publishes no figure for listening with cancellation off, and none for a full charge time.',
      },
      {
        question: 'Do AirPods Max 2 work with Android phones?',
        answer: 'Apple states that the headphones can be used as wireless Bluetooth headphones with non-Apple devices, but that functionality may be limited. The Apple-specific features on this page — spatial audio with head tracking, Live Translation and the Siri interactions — are described in Apple’s documentation in terms of Apple devices and current software.',
      },
      {
        question: 'Is there lossless audio on the AirPods Max 2?',
        answer: 'Yes, over USB-C. Apple lists Lossless Audio and ultra-low latency audio via USB-C on the specification page, and the USB-C Charge Cable is in the box. Nothing in Apple’s specification suggests the Bluetooth connection carries lossless audio.',
      },
      {
        question: 'Is the AirPods Max 2 water resistant?',
        answer: 'Apple lists no water- or sweat-resistance rating for this model on its specification page, so there is no published figure to rely on. Treat it as an indoor and travel headphone rather than something to wear for a workout or in the rain.',
      },
      {
        question: 'Does the AirPods Max 2 have a 3.5 mm headphone jack?',
        answer: 'No analogue input is listed. Apple documents Bluetooth 5.3 and USB-C, and describes USB-C as the wired path for lossless and ultra-low latency audio. There is no 3.5 mm jack and no analogue cable in the box.',
      },
      {
        question: 'What comes in the AirPods Max 2 box?',
        answer: 'Apple lists AirPods Max 2, the Smart Case, a USB-C Charge Cable and documentation. No analogue cable and no power adapter are listed.',
      },
      {
        question: 'Do all the colours cost the same?',
        answer: 'Apple lists Midnight, Starlight, Blue, Purple and Orange at one price on its US store, and the hardware is identical in every colour. The price box on this page gives the figure Apple published on the date shown; Amazon listings set their own prices independently.',
      },
    ],
    links: [
      {
        label: 'Audio & wearables',
        href: '/shop/audio-wearables',
        description: 'Every headphone, earbud and wearable the store carries.',
      },
      {
        label: 'Sony WH-1000XM5 spec sheet',
        href: '/quick-look/sony-wh-1000xm5-headphones',
        description: 'The lighter over-ear alternative, with Sony’s own battery, codec and multipoint figures.',
      },
      {
        label: 'Apple AirPods Pro 3 spec sheet',
        href: '/quick-look/apple-airpods-pro-3',
        description: 'Apple’s in-ear option, if you want the same ecosystem features in a smaller package.',
      },
      {
        label: 'All Quick Look spec sheets',
        href: '/quick-look',
        description: 'Browse every gadget spec sheet in the Quick Look section.',
      },
    ],
  },
}

export function getQuickLookGuide(slug: string): QuickLookGuide | undefined {
  return QUICK_LOOK_GUIDES[slug]
}

