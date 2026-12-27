
export const ACCOUNT_KINDS = Object.freeze({
  meta: { arg: 'adAccountId', noun: 'Meta ad account', find: "list_connector_accounts({provider:'meta'}) lists them all", path: '/api/meta/account-pick' },
  merchant: { arg: 'merchantCenterId', noun: 'Merchant Center account', find: "list_merchant_accounts({search:'part of the name'}) finds the others", path: '/api/merchant/account-pick' },
  ga: { arg: 'property', noun: 'Google Analytics property', plural: 'Google Analytics properties', find: 'list_analytics_properties lists them all', path: '/api/analytics/account-pick' },
});
const of = (kind, names) => names.map((n) => [n, kind]);
export const ACCOUNT_PICK_TOOLS = Object.freeze(Object.fromEntries([
  ...of('meta', ['get_meta_ad_account', 'check_ad_account_health', 'list_meta_ads', 'meta_insights', 'preview_meta_ad', 'estimate_meta_reach', 'meta_catalog_suggestions',
    'list_meta_audiences', 'list_meta_pixels', 'meta_dataset_quality', 'list_meta_playables', 'list_meta_ad_rules', 'meta_ad_rule_history', 'list_meta_ad_studies', 'get_meta_creative_test',
    'meta_ad_account_activity', 'list_meta_advertisable_apps', 'list_meta_ad_instagram_accounts', 'get_meta_ad_media', 'list_messenger_marketing_campaigns', 'estimate_messenger_marketing_delivery']),
  ...of('merchant', ['merchant_account_status', 'merchant_quota', 'merchant_report', 'merchant_issue_help', 'list_merchant_products', 'list_merchant_issues', 'list_merchant_promotions',
    'list_merchant_inventory', 'list_merchant_data_sources']),
  ...of('ga', ['analytics_report', 'analytics_realtime', 'list_analytics_definitions', 'list_analytics_metadata', 'check_analytics_compatibility', 'list_analytics_google_ads_links',
    'list_analytics_audiences', 'list_analytics_data_streams', 'get_analytics_stream_setup']),
]));
const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
export const accountArgOf = (tool) => { const k = own(ACCOUNT_PICK_TOOLS, String(tool)); return k ? ACCOUNT_KINDS[k].arg : null; };
export function accountMissing(tool, args) {
  const kind = own(ACCOUNT_PICK_TOOLS, String(tool)); if (!kind) return null;
  if (String(args?.[ACCOUNT_KINDS[kind].arg] ?? '').trim()) return null;
  const p = String(args?.platform || '').trim().toLowerCase();
  return tool === 'check_ad_account_health' && p && p !== 'meta' ? null : kind;
}
export const ACCOUNT_ARG_WORDS = 'Leave out to use the only one; with several, the answer lists them';
export const PICK_SHOWN = 50, FIND_SHOWN = 100;
export function findAccounts(rows, search) {
  const q = String(search || '').trim().toLowerCase();
  const hit = q ? rows.filter((a) => `${a.name || ''} ${a.accountId}`.toLowerCase().includes(q)) : rows;
  return { accounts: hit.slice(0, FIND_SHOWN), matched: hit.length, total: rows.length };
}
export const findNote = (d, search) => (d.accounts.length < d.matched ? `Showing ${d.accounts.length} of ${d.matched}${search ? ` matching "${search}"` : ''}. Pass search with part of the name or id to find another.` : '');
export function chooseAccount(kind, accounts) {
  const { arg, noun, plural, find } = ACCOUNT_KINDS[kind];
  const rows = (accounts || []).filter((a) => a?.id).map((a) => ({ id: String(a.id), name: String(a.name || '') }));
  if (!rows.length) return null;
  if (rows.length === 1) return { arg, id: rows[0].id };
  const shown = rows.slice(0, PICK_SHOWN), more = rows.length > shown.length ? `\nThese are the first ${shown.length}. ${find}.` : '';
  return { ok: true, needsAccount: true, arg, accounts: shown, total: rows.length, costCredits: 0,
    note: `This brand has ${rows.length} ${plural || `${noun}s`}. Call this again with ${arg} set to the one you mean:\n${shown.map((r) => `• ${r.name ? `${r.name}: ` : ''}${r.id}`).join('\n')}${more}` };
}
