import { CREDIT_CARD, type Category } from './merchants'

/**
 * Official cancel pages, keyed by the names in merchants.ts. Each link was opened and checked
 * on 3 November 2026; re-check them when adding to this list, as help pages move.
 */
export const CANCEL_LINKS: Record<string, { url: string; note?: string }> = {
  Netflix: { url: 'https://www.netflix.com/cancelplan' },
  Spotify: { url: 'https://support.spotify.com/uk/article/cancel-premium/' },
  'Amazon Prime': { url: 'https://www.amazon.co.uk/gp/primecentral', note: 'Sign in to manage your Prime membership' },
  Audible: { url: 'https://help.audible.co.uk/s/article/cancel-membership?language=en_GB' },
  'Kindle Unlimited': { url: 'https://www.amazon.co.uk/kindle-dbs/ku/ku-central' },
  Apple: { url: 'https://support.apple.com/en-gb/118428', note: 'Covers anything billed by Apple, including apps' },
  'YouTube Premium': { url: 'https://www.youtube.com/paid_memberships' },
  Google: { url: 'https://one.google.com/settings' },
  NOW: { url: 'https://www.nowtv.com/gb/help/article/how-do-i-cancel-now', note: 'Cancel on the NOW website, not in the app' },
  'Paramount+': { url: 'https://support.paramountplus.com/s/article/PI-How-do-I-cancel-my-subscription?language=en_GB' },
  DAZN: { url: 'https://www.dazn.com/en-GB/help/articles/16194539395613-how-do-i-cancel-my-subscription' },
  PlayStation: { url: 'https://www.playstation.com/en-gb/support/store/cancel-ps-store-subscription/' },
  Xbox: { url: 'https://account.microsoft.com/services' },
  Microsoft: { url: 'https://account.microsoft.com/services' },
  Adobe: {
    url: 'https://helpx.adobe.com/uk/account/individual/subscriptions-and-plans/renewals-and-cancellations/cancel-adobe-subscription.html',
    note: 'Annual plans paid monthly can have a cancellation fee',
  },
  ChatGPT: { url: 'https://help.openai.com/en/articles/7232927-canceling-your-chatgpt-subscription' },
  // Added and checked on 4 December 2026
  'Disney+': { url: 'https://www.disneyplus.com/account/subscription', note: 'Sign in, then cancel under Subscription' },
  Dropbox: { url: 'https://help.dropbox.com/plans/downgrade-dropbox-individual-plans' },
  'TV licence': { url: 'https://www.tvlicensing.co.uk/check-if-you-need-one/topics/telling-us-you-dont-need-a-tv-licence', note: 'Only if you no longer watch live TV or BBC iPlayer' },
}

/**
 * Bills people switch rather than cancel go to a comparison site for their type.
 * Plain links, no affiliate tracking. Checked on 4 December 2026.
 */
export const SWITCH_LINKS: Partial<Record<Category, string>> = {
  broadband: 'https://www.uswitch.com/broadband/',
  mobile: 'https://www.uswitch.com/mobiles/',
  energy: 'https://www.uswitch.com/gas-electricity/',
  insurance: 'https://www.moneysupermarket.com/insurance/',
  credit: 'https://www.moneysupermarket.com/loans/',
}

/** Credit cards switch by moving the balance to a 0% card. Checked on 4 December 2026. */
const CREDIT_CARD_SWITCH = 'https://www.moneysupermarket.com/credit-cards/balance-transfer/'

/** Where a regular payment's button goes: switch for bills on a comparison site, otherwise cancel, with a search when we have no official page */
export function actionFor(name: string, category: Category, description = ''): { label: 'Cancel' | 'Switch'; url: string; note?: string } {
  if (category === 'credit' && CREDIT_CARD.test(description.toUpperCase())) return { label: 'Switch', url: CREDIT_CARD_SWITCH }
  const sw = SWITCH_LINKS[category]
  if (sw) return { label: 'Switch', url: sw }
  const c = CANCEL_LINKS[name]
  if (c) return { label: 'Cancel', ...c }
  return { label: 'Cancel', url: `https://www.google.com/search?q=${encodeURIComponent(`how to cancel ${name} UK`)}` }
}
