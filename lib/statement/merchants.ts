export type Category =
  | 'subscriptions'
  | 'gym'
  | 'broadband'
  | 'mobile'
  | 'energy'
  | 'water'
  | 'councilTax'
  | 'tvLicence'
  | 'insurance'
  | 'credit'
  | 'housing'
  | 'groceries'
  | 'eatingOut'
  | 'transport'
  | 'shopping'
  | 'cash'
  | 'transfers'
  | 'fees'
  | 'other'

export const CATEGORY: Record<Category, { label: string; kind: 'subscription' | 'bill' | 'spending' | 'other'; tip?: string }> = {
  subscriptions: { label: 'Subscriptions', kind: 'subscription' },
  gym: { label: 'Gym and fitness', kind: 'subscription', tip: 'Check if an off-peak or cheaper gym membership covers when you actually go.' },
  broadband: { label: 'Broadband and TV', kind: 'bill', tip: 'Out of contract? Providers usually raise prices after the deal ends. Haggling or switching often cuts the bill.' },
  mobile: { label: 'Mobile', kind: 'bill', tip: 'If your phone is paid off, a SIM-only deal is usually much cheaper than staying on the same contract.' },
  energy: { label: 'Energy', kind: 'bill', tip: 'Compare fixed deals with the price cap, and give a meter reading so you are not paying for estimates.' },
  water: { label: 'Water', kind: 'bill', tip: 'A water meter can save money if fewer people live in the home than bedrooms. Ask your supplier about social tariffs.' },
  councilTax: { label: 'Council tax', kind: 'bill', tip: 'Live alone? You can get a 25% single person discount.' },
  tvLicence: { label: 'TV licence', kind: 'bill', tip: 'You only need one if you watch live TV or BBC iPlayer.' },
  insurance: { label: 'Insurance', kind: 'bill', tip: 'Renewal quotes are often higher than new-customer prices elsewhere, so compare before it renews.' },
  credit: { label: 'Loans and credit cards', kind: 'bill' },
  housing: { label: 'Rent or mortgage', kind: 'bill' },
  groceries: { label: 'Groceries', kind: 'spending' },
  eatingOut: { label: 'Eating out and takeaways', kind: 'spending' },
  transport: { label: 'Transport and fuel', kind: 'spending' },
  shopping: { label: 'Shopping', kind: 'spending' },
  cash: { label: 'Cash', kind: 'spending' },
  transfers: { label: 'Transfers', kind: 'other' },
  fees: { label: 'Bank fees and interest', kind: 'other', tip: 'Overdraft interest and fees add up. A 0% overdraft or moving savings to cover it can stop them.' },
  other: { label: 'Other', kind: 'spending' },
}

/** Credit card payments, told apart from loans so Switch can go to the right comparison page */
export const CREDIT_CARD = /PAYPAL CREDIT|BARCLAYCARD|AMEX|AMERICAN EXPRESS|CAPITAL ONE|VANQUIS|AQUA CARD|MBNA|CREDIT CARD/

/** Known names, matched against the cleaned-up description. Order matters: the first match wins. */
const KNOWN: [RegExp, string, Category][] = [
  // Streaming, music, apps and software
  [/NETFLIX/, 'Netflix', 'subscriptions'],
  [/SPOTIFY/, 'Spotify', 'subscriptions'],
  [/DISNEY ?PLUS|DISNEYPLUS|DISNEY\+/, 'Disney+', 'subscriptions'],
  [/AMAZON ?PRIME|PRIME VIDEO|AMZN ?PRIME|PRIME MEMBER/, 'Amazon Prime', 'subscriptions'],
  [/AUDIBLE/, 'Audible', 'subscriptions'],
  [/KINDLE UNLTD|KINDLE UNLIMITED/, 'Kindle Unlimited', 'subscriptions'],
  [/APPLE\.COM|APPLE ONE|ITUNES|APPLE MUSIC|ICLOUD/, 'Apple', 'subscriptions'],
  [/YOUTUBE|GOOGLE ?\*?YOUTUBE/, 'YouTube Premium', 'subscriptions'],
  [/GOOGLE ?\*?(STORAGE|ONE|PLAY)|GOOGLE ONE/, 'Google', 'subscriptions'],
  [/NOW ?TV|NOWTV|NOW ENTERTAINMENT/, 'NOW', 'subscriptions'],
  [/PARAMOUNT/, 'Paramount+', 'subscriptions'],
  [/DAZN/, 'DAZN', 'subscriptions'],
  [/TNT SPORT|DISCOVERY ?\+|DISCOVERY PLUS/, 'TNT Sports / discovery+', 'subscriptions'],
  [/BRITBOX/, 'BritBox', 'subscriptions'],
  [/ITVX/, 'ITVX', 'subscriptions'],
  [/DEEZER/, 'Deezer', 'subscriptions'],
  [/\bTIDAL\b/, 'Tidal', 'subscriptions'],
  [/XBOX|MICROSOFT ?\*?(GAME|XBOX)/, 'Xbox', 'subscriptions'],
  [/PLAYSTATION|SONY INTERACTIVE|\bPSN\b/, 'PlayStation', 'subscriptions'],
  [/NINTENDO/, 'Nintendo', 'subscriptions'],
  [/MICROSOFT ?\*?365|MSFT|MICROSOFT/, 'Microsoft', 'subscriptions'],
  [/ADOBE/, 'Adobe', 'subscriptions'],
  [/OPENAI|CHATGPT/, 'ChatGPT', 'subscriptions'],
  [/ANTHROPIC|CLAUDE\.AI/, 'Claude', 'subscriptions'],
  [/DROPBOX/, 'Dropbox', 'subscriptions'],
  [/CANVA/, 'Canva', 'subscriptions'],
  [/PATREON/, 'Patreon', 'subscriptions'],
  [/ONLYFANS/, 'OnlyFans', 'subscriptions'],
  [/DUOLINGO/, 'Duolingo', 'subscriptions'],
  [/HEADSPACE|CALM\.COM/, 'Meditation app', 'subscriptions'],
  [/LINKEDIN/, 'LinkedIn', 'subscriptions'],
  [/TINDER|BUMBLE|HINGE|MATCH\.COM/, 'Dating app', 'subscriptions'],
  [/NORDVPN|EXPRESSVPN|SURFSHARK/, 'VPN', 'subscriptions'],
  [/NORTON|MCAFEE|AVAST|KASPERSKY/, 'Antivirus', 'subscriptions'],
  [/TIMES NEWSPAPERS|THE TIMES|TELEGRAPH|GUARDIAN|FINANCIAL TIMES|ECONOMIST|SPECTATOR/, 'News subscription', 'subscriptions'],
  [/HELLO ?FRESH|GOUSTO|MINDFUL CHEF/, 'Recipe box', 'subscriptions'],
  [/DELIVEROO PLUS|UBER ONE/, 'Delivery membership', 'subscriptions'],
  [/RINGGO|PAYBYPHONE/, 'Parking app', 'transport'],
  // Gyms
  [/PURE ?GYM|THE GYM GROUP|GYM GROUP|DAVID LLOYD|NUFFIELD|ANYTIME FITNESS|VIRGIN ACTIVE|BANNATYNE|SNAP FITNESS|EVERYONE ACTIVE|BETTER LEISURE|\bGLL\b|STRAVA|PELOTON|CLASSPASS/, 'Gym', 'gym'],
  // Broadband and TV
  [/\bSKY\b|SKY DIGITAL|SKY UK/, 'Sky', 'broadband'],
  [/VIRGIN ?MEDIA/, 'Virgin Media', 'broadband'],
  [/\bBT\b|BT GROUP|BRITISH TELECOM/, 'BT', 'broadband'],
  [/TALKTALK/, 'TalkTalk', 'broadband'],
  [/PLUSNET/, 'Plusnet', 'broadband'],
  [/HYPEROPTIC|COMMUNITY FIBRE|SHELL ENERGY BROADBAND|NOW BROADBAND|ZEN INTERNET|YOUFIBRE|TRUESPEED|GIGACLEAR|CUCKOO|LIGHTSPEED|BRSK/, 'Broadband', 'broadband'],
  // Mobile
  [/VODAFONE/, 'Vodafone', 'mobile'],
  [/\bEE\b|EE LIMITED/, 'EE', 'mobile'],
  [/\bO2\b|TELEFONICA/, 'O2', 'mobile'],
  [/\bTHREE\b|HUTCHISON 3G|\bH3G\b/, 'Three', 'mobile'],
  [/GIFFGAFF/, 'giffgaff', 'mobile'],
  [/TESCO MOBILE/, 'Tesco Mobile', 'mobile'],
  [/VOXI|SMARTY|LEBARA|LYCAMOBILE|ID MOBILE|SKY MOBILE|IDMOBILE|ASDA MOBILE|LIFE MOBILE/, 'Mobile', 'mobile'],
  // Energy and water
  [/OCTOPUS ENERGY|BRITISH GAS|\bEDF\b|E\.ON|EON NEXT|\bOVO\b|SCOTTISH ?POWER|SO ENERGY|UTILITA|SHELL ENERGY|OUTFOX|BULB|SSE ENERGY|SWSE|GOOD ENERGY|ECOTRICITY/, 'Energy', 'energy'],
  [/\bWATER\b|AFFINITY|SEVERN TRENT|ANGLIAN|YORKSHIRE W|UNITED UTILITIES|NORTHUMBRIAN|SOUTHERN W|WESSEX W|DWR CYMRU|WELSH WATER|SES WATER|PORTSMOUTH W/, 'Water', 'water'],
  [/COUNCIL TAX|\bCOUNCIL\b|BOROUGH|CITY OF .* COUNCIL|DISTRICT COUNCIL/, 'Council tax', 'councilTax'],
  [/TV LICEN[CS]E|\bTVL\b/, 'TV licence', 'tvLicence'],
  // Insurance
  [/INSURANCE|ADMIRAL|AVIVA|DIRECT LINE|CHURCHILL|HASTINGS|\bLV\b|LIVERPOOL VICTORIA|\bAXA\b|AGEAS|ESURE|SHEILAS|ZURICH|LEGAL ?& ?GENERAL|ROYAL LONDON|VITALITY|BUPA|PETPLAN|BOUGHT BY MANY|MANYPETS|DEFAQTO|ALLIANZ|\bRAC\b|\bAA\b INSURANCE|GREEN FLAG|SIMPLY BUSINESS/, 'Insurance', 'insurance'],
  // Credit
  [CREDIT_CARD, 'Credit', 'credit'],
  [/LOAN|FINANCE|KLARNA|CLEARPAY|ZOPA|NOVUNA|BLACK HORSE|MOTONOVO/, 'Credit', 'credit'],
  [/MORTGAGE|\bRENT\b|LETTINGS|ESTATE AGENT|HOUSING ASSOC/, 'Housing', 'housing'],
  // Everyday spending
  [/TESCO|SAINSBURY|ASDA|MORRISONS|\bALDI\b|\bLIDL\b|WAITROSE|CO-?OP|\bM ?& ?S\b|MARKS ?& ?SPENCER|M&S SIMPLY|OCADO|ICELAND|FARMFOODS|\bSPAR\b|ONE STOP|BUDGENS|NISA|COSTCO/, 'Groceries', 'groceries'],
  [/DELIVEROO|UBER ?\*?EATS|JUST ?EAT|MCDONALD|BURGER KING|KFC|NANDO|PIZZA|GREGGS|COSTA|STARBUCKS|\bPRET\b|CAFFE NERO|\bLEON\b|WAGAMAMA|SUBWAY|DOMINO|FIVE GUYS|TACO BELL|WETHERSPOON|\bPUB\b|RESTAURANT|CAFE|COFFEE|TOO GOOD TO GO/, 'Eating out', 'eatingOut'],
  [/\bTFL\b|TRANSPORT FOR LONDON|TRAINLINE|NATIONAL RAIL|LNER|AVANTI|GWR|NORTHERN|SOUTHERN RAIL|THAMESLINK|SOUTH WESTERN|CROSSCOUNTRY|SCOTRAIL|\bUBER\b|BOLT\.EU|ADDISON LEE|\bSHELL\b|\bBP\b|\bESSO\b|TEXACO|JET PETROL|\bGULF\b|PARKING|NCP|DVLA|STAGECOACH|ARRIVA|FIRST BUS|NATIONAL EXPRESS|EASYJET|RYANAIR|BRITISH AIRWAYS/, 'Transport', 'transport'],
  [/AMAZON|AMZN|EBAY|ARGOS|JOHN LEWIS|\bASOS\b|VINTED|ZARA|PRIMARK|\bNEXT\b|H ?& ?M|BOOTS|SUPERDRUG|CURRYS|IKEA|B ?& ?Q|WICKES|SCREWFIX|TEMU|SHEIN|ETSY|TK ?MAXX|SPORTS DIRECT|JD SPORTS|WHSMITH|POUNDLAND|B&M|THE RANGE|DUNELM|HOMEBASE|PAYPAL/, 'Shopping', 'shopping'],
  [/CASH (WITHDRAWAL|MACHINE)|\bATM\b|LINK ATM|CASH WDL|CASHPOINT/, 'Cash', 'cash'],
  [/OVERDRAFT|INTEREST CHARGED|DEBIT INTEREST|ARRANGED OD|UNARRANGED|\bFEE\b|FEES|CHARGE|NON-STERLING|NON STERLING|FOREIGN TRANS/, 'Fees', 'fees'],
  [/TRANSFER|\bTFR\b|\bFPO\b|FASTER PAYMENT|TO SAVINGS|SAVINGS POT|\bPOT\b|MONZO POT|\bISA\b|VANGUARD|TRADING 212|HARGREAVES|AJ BELL|FREETRADE|\bCHIP\b|\bPLUM\b|MONEYBOX|REVOLUT|\bWISE\b/, 'Transfer', 'transfers'],
]

/** Words banks add around the merchant name, removed before matching and grouping. */
const NOISE =
  /\b(CARD PAYMENT TO|CARD PAYMENT|PAYMENT TO|DIRECT DEBIT TO|TO|FROM|DD|SO|STO|CHQ|TFR|FPI|PAYMENT|PURCHASE|CONTACTLESS|DEBIT CARD|VISA|VIS|POS|CPT|DEB|DDR|D\/D|DIRECT DEBIT|STANDING ORDER|S\/O|BGC|BP|FPO|FPI|ON \d{1,2} \w{3}|\d{1,2}[A-Z]{3}\d{2}|GBR|GB|UK|LTD|LIMITED|PLC|LONDON|INTERNET|ONLINE|WWW|COM|CO|REF|REFERENCE|RATE|\d+(\.\d+)?)\b/g

export function cleanDescription(desc: string): string {
  return desc
    .toUpperCase()
    .replace(/[*#:/\\|_]/g, ' ')
    .replace(/\.(COM|CO\.UK|NET)\b/g, ' ')
    .replace(NOISE, ' ')
    .replace(/[^A-Z&+' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Direct debits and standing orders are usually marked on UK statements */
export const isRegularMarker = (desc: string) => /\b(DD|DDR|DIRECT DEBIT|D\/D|SO|S\/O|STANDING ORDER|STO)\b/i.test(desc)

export interface Merchant {
  /** Key to group the same payee across months */
  key: string
  name: string
  category: Category
  known: boolean
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

export function identify(desc: string, amount: number): Merchant {
  const upper = desc.toUpperCase()
  const cleaned = cleanDescription(desc)
  for (const [re, name, category] of KNOWN) {
    if (re.test(upper) || re.test(cleaned)) {
      // Group each known name separately, but keep different shops in broad categories apart
      const generic = ['Gym', 'Broadband', 'Mobile', 'Energy', 'Water', 'Insurance', 'Credit', 'Housing', 'Groceries', 'Eating out', 'Transport', 'Shopping', 'Transfer', 'Fees', 'Cash', 'News subscription', 'Dating app', 'VPN', 'Antivirus', 'Recipe box', 'Meditation app', 'Delivery membership', 'Parking app'].includes(name)
      const words = cleaned.split(' ').slice(0, 3).join(' ')
      return { key: generic ? `${name}:${words}` : name, name: generic ? titleCase(words) || name : name, category, known: true }
    }
  }
  const words = cleaned.split(' ').filter((w) => w.length > 1).slice(0, 3).join(' ')
  return { key: words || upper.slice(0, 20), name: titleCase(words || desc.slice(0, 30)), category: amount > 0 ? 'transfers' : 'other', known: false }
}
