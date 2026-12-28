const SPELLED = { 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ı': 'i' };
export const INVISIBLE = /[\p{DI}\p{Me}]+/gu;
export function plainWords(s) {
  return String(s == null ? '' : s).normalize('NFKC').replace(INVISIBLE, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .replace(/[ßæœøłđðþı]/g, (c) => SPELLED[c]).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}
export const plainName = (s) => plainWords(s).replace(/ /g, '');

const NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
const SHORT_WORDS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
let _cutter;
const cut = (w) => {
  if (!NO_SPACES.test(w) || typeof Intl === 'undefined' || !Intl.Segmenter) return [w];
  _cutter = _cutter || new Intl.Segmenter('ja', { granularity: 'word' });
  return [..._cutter.segment(w)].filter((x) => x.isWordLike !== false).map((x) => x.segment);
};
export const splitWords = (t, min = 1) => String(t || '').split(' ').filter(Boolean).flatMap(cut).filter((w) => (SHORT_WORDS.test(w) ? w.length * 2 : w.length) >= min);
export const wordsOf = (s, min = 1) => splitWords(plainWords(s), min);
export const otherAlphabet = (s) => /[^\P{L}\p{Script=Latin}]/u.test(String(s || ''));
