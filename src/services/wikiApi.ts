const LANG_MAP: Record<string, string> = {
  tr: 'tr', en: 'en', fr: 'fr', es: 'es', de: 'de', ru: 'ru', ar: 'ar',
};

export async function getWikiSummary(scientificName: string, lang: string): Promise<string> {
  const wikiLang = LANG_MAP[lang] || 'en';
  const encoded = encodeURIComponent(scientificName.replace(/ /g, '_'));

  try {
    const res = await fetch(
      `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
      { headers: { 'Accept': 'application/json' } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.extract && data.extract.length > 20) return data.extract;
    }
  } catch {}

  if (wikiLang !== 'en') {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
        { headers: { 'Accept': 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        return data.extract || '';
      }
    } catch {}
  }

  return '';
}
