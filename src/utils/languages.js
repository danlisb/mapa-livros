// Maps MARC 21 (ISO 639-2/B) language codes returned by the Open Library API
// to the ISO 639-3 code and English name used by the REST Countries API.
// Several codes differ between the two standards (fre/fra, ger/deu, chi/zho,
// dut/nld, gre/ell), so we query REST Countries by the English name to stay robust.
const MARC_LANGUAGES = {
  eng: { code: 'eng', name: 'english' },
  por: { code: 'por', name: 'portuguese' },
  spa: { code: 'spa', name: 'spanish' },
  fre: { code: 'fra', name: 'french' },
  ger: { code: 'deu', name: 'german' },
  ita: { code: 'ita', name: 'italian' },
  dut: { code: 'nld', name: 'dutch' },
  rus: { code: 'rus', name: 'russian' },
  chi: { code: 'zho', name: 'chinese' },
  jpn: { code: 'jpn', name: 'japanese' },
  ara: { code: 'ara', name: 'arabic' },
  gre: { code: 'ell', name: 'greek' },
  heb: { code: 'heb', name: 'hebrew' },
  hin: { code: 'hin', name: 'hindi' },
  kor: { code: 'kor', name: 'korean' },
  swe: { code: 'swe', name: 'swedish' },
  pol: { code: 'pol', name: 'polish' },
  tur: { code: 'tur', name: 'turkish' },
  dan: { code: 'dan', name: 'danish' },
  nor: { code: 'nor', name: 'norwegian' },
  fin: { code: 'fin', name: 'finnish' },
  cze: { code: 'ces', name: 'czech' },
}

// Returns { code, name } for a MARC code, or null when unknown/missing.
export function resolveLanguage(marc) {
  if (!marc) return null
  return MARC_LANGUAGES[marc.toLowerCase()] ?? null
}

export { MARC_LANGUAGES }
