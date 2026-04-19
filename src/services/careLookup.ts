interface CareData {
  watering: { tr: string; en: string };
  sunlight: { tr: string; en: string };
  height: { tr: string; en: string };
  origin: { tr: string; en: string };
  bloom: { tr: string; en: string };
  type: { tr: string; en: string };
}

const CARE_DB: Record<string, CareData> = {
  'monstera deliciosa': {
    watering: { tr: 'Haftada 1-2 kez', en: 'Once or twice a week' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '60-180 cm', en: '60-180 cm' },
    origin: { tr: 'Orta Amerika', en: 'Central America' },
    bloom: { tr: 'Nadiren iç mekanda', en: 'Rarely indoors' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
  'epipremnum aureum': {
    watering: { tr: '7-10 günde bir', en: 'Every 7-10 days' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: 'Sarmaşık, 1-3 m', en: 'Vine, 1-3 m' },
    origin: { tr: 'Güney Pasifik', en: 'South Pacific' },
    bloom: { tr: 'Çiçek açmaz', en: 'Does not bloom' },
    type: { tr: 'Sarmaşık / İç mekan', en: 'Vine / Indoor' },
  },
  'spathiphyllum wallisii': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Kolombiya, Venezuela', en: 'Colombia, Venezuela' },
    bloom: { tr: 'İlkbahar-Yaz', en: 'Spring–Summer' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
  'spathiphyllum': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Kolombiya, Venezuela', en: 'Colombia, Venezuela' },
    bloom: { tr: 'İlkbahar-Yaz', en: 'Spring–Summer' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
  'dracaena trifasciata': {
    watering: { tr: '2-3 haftada bir', en: 'Every 2-3 weeks' },
    sunlight: { tr: 'Dolaylı ışık', en: 'Indirect light' },
    height: { tr: '60-120 cm', en: '60-120 cm' },
    origin: { tr: 'Batı Afrika', en: 'West Africa' },
    bloom: { tr: 'Nadiren', en: 'Rarely' },
    type: { tr: 'Sukulent / İç mekan', en: 'Succulent / Indoor' },
  },
  'sansevieria trifasciata': {
    watering: { tr: '2-3 haftada bir', en: 'Every 2-3 weeks' },
    sunlight: { tr: 'Düşük-parlak ışık', en: 'Low to bright light' },
    height: { tr: '60-120 cm', en: '60-120 cm' },
    origin: { tr: 'Batı Afrika', en: 'West Africa' },
    bloom: { tr: 'Nadiren', en: 'Rarely' },
    type: { tr: 'Sukulent / İç mekan', en: 'Succulent / Indoor' },
  },
  'chlorophytum comosum': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Orta dolaylı ışık', en: 'Medium indirect light' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Güney Afrika', en: 'South Africa' },
    bloom: { tr: 'İlkbahar-Yaz', en: 'Spring–Summer' },
    type: { tr: 'Asılı bitki / İç mekan', en: 'Hanging / Indoor' },
  },
  'aloe vera': {
    watering: { tr: '2-3 haftada bir', en: 'Every 2-3 weeks' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '30-90 cm', en: '30-90 cm' },
    origin: { tr: 'Arap Yarımadası', en: 'Arabian Peninsula' },
    bloom: { tr: 'Yaz', en: 'Summer' },
    type: { tr: 'Sukulent', en: 'Succulent' },
  },
  'phalaenopsis': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '30-90 cm', en: '30-90 cm' },
    origin: { tr: 'Güneydoğu Asya', en: 'Southeast Asia' },
    bloom: { tr: '2-3 ay boyunca', en: 'For 2-3 months' },
    type: { tr: 'Orkide / İç mekan', en: 'Orchid / Indoor' },
  },
  'rosa': {
    watering: { tr: 'Haftada 2 kez', en: 'Twice a week' },
    sunlight: { tr: 'Tam güneş (6+ saat)', en: 'Full sun (6+ hours)' },
    height: { tr: '30-200 cm', en: '30-200 cm' },
    origin: { tr: 'Asya kökenli', en: 'Asian origin' },
    bloom: { tr: 'İlkbahar-Sonbahar', en: 'Spring–Autumn' },
    type: { tr: 'Çalı', en: 'Shrub' },
  },
  'lavandula': {
    watering: { tr: '2 haftada bir', en: 'Every 2 weeks' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Akdeniz', en: 'Mediterranean' },
    bloom: { tr: 'Yaz', en: 'Summer' },
    type: { tr: 'Otsu bitki', en: 'Herb' },
  },
  'helianthus annuus': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Tam güneş (8+ saat)', en: 'Full sun (8+ hours)' },
    height: { tr: '60-300 cm', en: '60-300 cm' },
    origin: { tr: 'Kuzey Amerika', en: 'North America' },
    bloom: { tr: 'Yaz-Sonbahar', en: 'Summer–Autumn' },
    type: { tr: 'Yıllık', en: 'Annual' },
  },
  'tulipa': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '10-70 cm', en: '10-70 cm' },
    origin: { tr: 'Orta Asya / Türkiye', en: 'Central Asia / Turkey' },
    bloom: { tr: 'İlkbahar', en: 'Spring' },
    type: { tr: 'Soğanlı bitki', en: 'Bulbous plant' },
  },
  'anthurium': {
    watering: { tr: 'Haftada 1-2 kez', en: 'Once or twice a week' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '30-50 cm', en: '30-50 cm' },
    origin: { tr: 'Güney Amerika', en: 'South America' },
    bloom: { tr: 'Yıl boyunca', en: 'Year-round' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
  'calathea': {
    watering: { tr: 'Haftada 1-2 kez', en: 'Once or twice a week' },
    sunlight: { tr: 'Düşük-orta dolaylı ışık', en: 'Low to medium indirect light' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Brezilya', en: 'Brazil' },
    bloom: { tr: 'Yaz', en: 'Summer' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
  'ficus lyrata': {
    watering: { tr: '7-10 günde bir', en: 'Every 7-10 days' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '1-3 m', en: '1-3 m' },
    origin: { tr: 'Batı Afrika', en: 'West Africa' },
    bloom: { tr: 'İç mekanda çiçek açmaz', en: 'Does not bloom indoors' },
    type: { tr: 'Ağaç / İç mekan', en: 'Tree / Indoor' },
  },
  'ficus benjamina': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '1-3 m', en: '1-3 m' },
    origin: { tr: 'Güney Asya, Avustralya', en: 'South Asia, Australia' },
    bloom: { tr: 'İç mekanda nadiren', en: 'Rarely indoors' },
    type: { tr: 'Ağaç / İç mekan', en: 'Tree / Indoor' },
  },
  'begonia': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Parlak dolaylı ışık', en: 'Bright indirect light' },
    height: { tr: '15-45 cm', en: '15-45 cm' },
    origin: { tr: 'Tropik bölgeler', en: 'Tropical regions' },
    bloom: { tr: 'İlkbahar-Sonbahar', en: 'Spring–Autumn' },
    type: { tr: 'Çiçekli / İç mekan', en: 'Flowering / Indoor' },
  },
  'chrysanthemum': {
    watering: { tr: 'Haftada 1-2 kez', en: 'Once or twice a week' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '30-90 cm', en: '30-90 cm' },
    origin: { tr: 'Çin, Japonya', en: 'China, Japan' },
    bloom: { tr: 'Sonbahar', en: 'Autumn' },
    type: { tr: 'Çok yıllık', en: 'Perennial' },
  },
  'geranium': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Güney Afrika', en: 'South Africa' },
    bloom: { tr: 'İlkbahar-Sonbahar', en: 'Spring–Autumn' },
    type: { tr: 'Çiçekli bitki', en: 'Flowering plant' },
  },
  'pelargonium': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Tam güneş', en: 'Full sun' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Güney Afrika', en: 'South Africa' },
    bloom: { tr: 'İlkbahar-Sonbahar', en: 'Spring–Autumn' },
    type: { tr: 'Çiçekli bitki', en: 'Flowering plant' },
  },
  'zamioculcas zamiifolia': {
    watering: { tr: '2-3 haftada bir', en: 'Every 2-3 weeks' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: '45-60 cm', en: '45-60 cm' },
    origin: { tr: 'Doğu Afrika', en: 'East Africa' },
    bloom: { tr: 'Nadiren', en: 'Rarely' },
    type: { tr: 'Sukulent / İç mekan', en: 'Succulent / Indoor' },
  },
  'pothos': {
    watering: { tr: '7-10 günde bir', en: 'Every 7-10 days' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: 'Sarmaşık, 1-3 m', en: 'Vine, 1-3 m' },
    origin: { tr: 'Güney Pasifik', en: 'South Pacific' },
    bloom: { tr: 'Çiçek açmaz', en: 'Does not bloom' },
    type: { tr: 'Sarmaşık / İç mekan', en: 'Vine / Indoor' },
  },
  'peace lily': {
    watering: { tr: 'Haftada 1 kez', en: 'Once a week' },
    sunlight: { tr: 'Düşük-orta ışık', en: 'Low to medium light' },
    height: { tr: '30-60 cm', en: '30-60 cm' },
    origin: { tr: 'Kolombiya, Venezuela', en: 'Colombia, Venezuela' },
    bloom: { tr: 'İlkbahar-Yaz', en: 'Spring–Summer' },
    type: { tr: 'Tropikal / İç mekan', en: 'Tropical / Indoor' },
  },
};

export function getCareData(scientificName: string, lang: string): {
  watering?: string; sunlight?: string; height?: string;
  origin?: string; bloom?: string; type?: string;
} | null {
  const key = scientificName.toLowerCase().trim();
  const l = lang === 'tr' ? 'tr' : 'en';

  // Exact match
  if (CARE_DB[key]) {
    const d = CARE_DB[key];
    return {
      watering: d.watering[l],
      sunlight: d.sunlight[l],
      height: d.height[l],
      origin: d.origin[l],
      bloom: d.bloom[l],
      type: d.type[l],
    };
  }

  // Genus-level match (first word)
  const genus = key.split(' ')[0];
  if (CARE_DB[genus]) {
    const d = CARE_DB[genus];
    return {
      watering: d.watering[l],
      sunlight: d.sunlight[l],
      height: d.height[l],
      origin: d.origin[l],
      bloom: d.bloom[l],
      type: d.type[l],
    };
  }

  return null;
}
