/**
 * analytics.js — the visitor tracking the site loads, and where it does not.
 *
 * Two trackers, both optional (content.json → analytics):
 *   googleAnalytics  a GA4 measurement ID, "G-XXXXXXXXXX"
 *   clarity          a Microsoft Clarity project ID
 *
 * Both set cookies, and the site shows no consent banner. So instead of asking,
 * the page does not load either of them at all for visitors in the EU, the UK
 * and the rest of Europe, or for anyone whose browser sends a do-not-track
 * signal. Everyone else is tracked without being asked.
 *
 * "In Europe" is read from the browser's time zone, which needs no network
 * request. It is a heuristic, not geolocation: someone in Paris with their
 * clock set to New York would be tracked. As a second line, Google Analytics is
 * told to keep its cookies off for European countries, which Google decides by
 * IP address.
 *
 * The snippet runs from <head> (scripts/prerender.mjs writes it there), so it
 * is plain ES5 and self-contained.
 */

/** Zones outside the Europe/ prefix that are still EU, EEA or UK territory, plus the legacy aliases. */
export const EUROPE_TIMEZONES = [
  // EU and EEA islands and outermost regions
  'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Reykjavik', 'Atlantic/Faroe', 'Atlantic/Jan_Mayen',
  'Arctic/Longyearbyen', 'Indian/Reunion', 'Indian/Mayotte', 'America/Guadeloupe', 'America/Martinique', 'America/Cayenne',
  'America/Marigot', 'America/St_Barthelemy', 'Africa/Ceuta', 'Asia/Nicosia', 'Asia/Famagusta',
  // old names some systems still report
  'GB', 'GB-Eire', 'Eire', 'Iceland', 'Poland', 'Portugal', 'CET', 'MET', 'EET', 'WET',
]

/** EEA + UK + Switzerland, for Google's own region-specific consent defaults. */
export const EUROPE_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

// IDs go into an inline <script>, so they are checked rather than trusted.
const GA_ID = /^G-[A-Z0-9]{4,20}$/
const CLARITY_ID = /^[a-z0-9]{6,20}$/

/** The IDs that are set and well formed: { ga, clarity }, each "" when absent. */
export function analyticsIds(content = {}) {
  const a = content.analytics || {}
  const ga = String(a.googleAnalytics || '').trim()
  const clarity = String(a.clarity || '').trim()
  return { ga: GA_ID.test(ga) ? ga : '', clarity: CLARITY_ID.test(clarity) ? clarity : '' }
}

/** Names of the trackers in use, for the footer's disclosure line. */
export function analyticsNames(content) {
  const { ga, clarity } = analyticsIds(content)
  return [ga && 'Google Analytics', clarity && 'Microsoft Clarity'].filter(Boolean)
}

/** The inline script for <head>, or "" when no tracker is configured. `host` is the only hostname it runs on. */
export function analyticsSnippet(content, host) {
  const { ga, clarity } = analyticsIds(content)
  if (!ga && !clarity) return ''
  return `(function(w,d,n){
  if(w.location.hostname.replace(/^www\\./,'')!==${JSON.stringify(host)})return;
  if(n.globalPrivacyControl||n.doNotTrack==='1'||w.doNotTrack==='1')return;
  var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  if(!tz||/^Europe\\//.test(tz)||${JSON.stringify(EUROPE_TIMEZONES)}.indexOf(tz)>-1)return;
  function load(src){var s=d.createElement('script');s.async=true;s.src=src;d.head.appendChild(s)}
  var ga=${JSON.stringify(ga)},cl=${JSON.stringify(clarity)};
  if(ga){
    w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments)};
    var off={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
    w.gtag('consent','default',{analytics_storage:'denied',ad_storage:off.ad_storage,ad_user_data:off.ad_user_data,ad_personalization:off.ad_personalization,region:${JSON.stringify(EUROPE_COUNTRIES)}});
    w.gtag('consent','default',{analytics_storage:'granted',ad_storage:off.ad_storage,ad_user_data:off.ad_user_data,ad_personalization:off.ad_personalization});
    w.gtag('js',new Date());w.gtag('config',ga);
    load('https://www.googletagmanager.com/gtag/js?id='+ga);
  }
  if(cl){
    w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};
    load('https://www.clarity.ms/tag/'+cl);
  }
})(window,document,navigator);`
}
