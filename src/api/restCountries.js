const LANG_URL = 'https://restcountries.com/v3.1/lang'

// Fetches countries whose languages include the given English language name.
// REST Countries returns 404 when no country matches; we treat that as empty.
export async function getCountriesByLanguage(languageName) {
  const url = `${LANG_URL}/${encodeURIComponent(languageName)}?fields=name,latlng,flags,cca2`
  const response = await fetch(url)
  if (response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`REST Countries request failed: ${response.status}`)
  }
  const data = await response.json()
  return data.map(normalizeCountry)
}

function normalizeCountry(country) {
  return {
    code: country.cca2,
    name: country.name?.common ?? 'Unknown',
    latlng: country.latlng ?? null,
    flag: country.flags?.png ?? null,
  }
}
