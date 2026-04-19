import { FlowerResult } from '../types';
import { identifyWithiNaturalist } from './iNaturalistApi';

const PLANTNET_API_KEY = '2b1047Zey3P6WW5bqOEA7zSvZu';
const PLANTNET_URL = 'https://my-api.plantnet.org/v2/identify/all';

async function identifyWithPlantNet(imageUri: string, lang: string): Promise<FlowerResult> {
  const formData = new FormData();
  formData.append('images', { uri: imageUri, type: 'image/jpeg', name: 'plant.jpg' } as any);
  formData.append('organs', 'auto');

  const url = `${PLANTNET_URL}?api-key=${PLANTNET_API_KEY}&lang=${lang}&include-related-images=false`;
  const response = await fetch(url, { method: 'POST', body: formData });

  if (response.status === 404) throw new Error('NOT_FOUND');
  if (response.status === 429) throw new Error('API kotası doldu. Birkaç dakika bekleyip tekrar dene.');
  if (!response.ok) throw new Error(`Sunucu hatası (${response.status}).`);

  const data = await response.json();
  if (!data.results?.length) throw new Error('NOT_FOUND');

  const best = data.results[0];
  const species = best.species;
  const commonNames: string[] = species.commonNames || [];
  const name = commonNames[0] || species.scientificNameWithoutAuthor;
  const family: string = species.family?.scientificNameWithoutAuthor || '';
  const genus: string = species.genus?.scientificNameWithoutAuthor || '';

  return {
    name,
    scientificName: species.scientificNameWithoutAuthor,
    confidence: best.score,
    description: '',
    care: {},
    tags: [family, genus].filter(Boolean),
    wfo: family ? { id: '', family, status: '', verified: false } : undefined,
  };
}

export async function identifyPlant(imageUri: string, lang: string = 'en'): Promise<FlowerResult> {
  try {
    return await identifyWithPlantNet(imageUri, lang);
  } catch (err: any) {
    if (err.message === 'NOT_FOUND') {
      // Fallback: iNaturalist (mantar, hayvan, geniş tür desteği)
      return await identifyWithiNaturalist(imageUri);
    }
    throw err;
  }
}
