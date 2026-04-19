import * as Location from 'expo-location';

export interface DayForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  icon: string;
  isRainy: boolean;
}

export interface WeatherData {
  temp: number;
  condition: string;
  isRainy: boolean;
  city: string;
  icon: string;
  forecast: DayForecast[];
}

const WMO_CODES: Record<number, { label: string; icon: string; rainy: boolean }> = {
  0:  { label: 'Clear sky', icon: 'sunny', rainy: false },
  1:  { label: 'Mainly clear', icon: 'sunny', rainy: false },
  2:  { label: 'Partly cloudy', icon: 'partly-sunny', rainy: false },
  3:  { label: 'Overcast', icon: 'cloudy', rainy: false },
  45: { label: 'Foggy', icon: 'cloud', rainy: false },
  48: { label: 'Foggy', icon: 'cloud', rainy: false },
  51: { label: 'Light drizzle', icon: 'rainy', rainy: true },
  53: { label: 'Drizzle', icon: 'rainy', rainy: true },
  55: { label: 'Heavy drizzle', icon: 'rainy', rainy: true },
  61: { label: 'Slight rain', icon: 'rainy', rainy: true },
  63: { label: 'Rain', icon: 'rainy', rainy: true },
  65: { label: 'Heavy rain', icon: 'rainy', rainy: true },
  71: { label: 'Light snow', icon: 'snow', rainy: false },
  73: { label: 'Snow', icon: 'snow', rainy: false },
  80: { label: 'Rain showers', icon: 'rainy', rainy: true },
  81: { label: 'Rain showers', icon: 'rainy', rainy: true },
  95: { label: 'Thunderstorm', icon: 'thunderstorm', rainy: true },
};

function fetchWithTimeout(url: string, ms = 6000): Promise<Response> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(url).then(res => { clearTimeout(timer); resolve(res); }).catch(err => { clearTimeout(timer); reject(err); });
  });
}

async function getCoords(): Promise<{ lat: number; lon: number; city: string } | null> {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const [place] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      return {
        lat: loc.coords.latitude,
        lon: loc.coords.longitude,
        city: place?.city || place?.region || '',
      };
    }
  } catch {}

  // İzin yoksa IP tabanlı yaklaşık konum (şehir gösterilmez)
  try {
    const res = await fetchWithTimeout('https://ip-api.com/json/?fields=lat,lon');
    if (res.ok) {
      const geo = await res.json();
      return { lat: geo.lat, lon: geo.lon, city: '' };
    }
  } catch {}

  return null;
}

export async function getWeather(): Promise<WeatherData | null> {
  try {
    const coords = await getCoords();
    if (!coords) return null;

    const wRes = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`
    );
    if (!wRes.ok) return null;
    const w = await wRes.json();

    const cw = w.current_weather;
    const info = WMO_CODES[cw.weathercode] || { label: 'Unknown', icon: 'cloud', rainy: false };

    const forecast: DayForecast[] = (w.daily?.time || []).slice(0, 3).map((date: string, i: number) => {
      const code = w.daily.weathercode[i];
      const fi = WMO_CODES[code] || { label: 'Unknown', icon: 'cloud', rainy: false };
      return {
        date,
        maxTemp: Math.round(w.daily.temperature_2m_max[i]),
        minTemp: Math.round(w.daily.temperature_2m_min[i]),
        icon: fi.icon,
        isRainy: fi.rainy,
      };
    });

    return {
      temp: Math.round(cw.temperature),
      condition: info.label,
      isRainy: info.rainy,
      city: coords.city,
      icon: info.icon,
      forecast,
    };
  } catch {
    return null;
  }
}
