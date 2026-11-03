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
}
