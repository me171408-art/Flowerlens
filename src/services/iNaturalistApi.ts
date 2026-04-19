import { FlowerResult } from '../types';

const INATURALIST_URL = 'https://api.inaturalist.org/v1/computervision/score_image';

export async function identifyWithiNaturalist(imageUri: string): Promise<FlowerResult> {
  const formData = new FormData();
  formData.append('image', { uri: imageUri, type: 'image/jpeg', name: 'photo.jpg' } as any);

  const response = await fetch(INATURALIST_URL, {
    method: 'POST',
    body: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  if (!response.ok) throw new Error(`iNaturalist error (${response.status})`);

  const data = await response.json();
  const results = data.results;
  if (!results?.length) throw new Error('Tür tespit edilemedi.');

  const best = results[0];
  const taxon = best.taxon;
  const name = taxon.preferred_common_name || taxon.name;
  const scientificName = taxon.name;
  const family = taxon.iconic_taxon_name || '';
  const isMushroom = taxon.iconic_taxon_name === 'Fungi';

  return {
    name,
    scientificName,
    confidence: best.combined_score ?? 0,
    description: '',
    care: {},
    tags: [
      family,
      isMushroom ? 'Mantar' : '',
      taxon.rank || '',
    ].filter(Boolean),
  };
}
