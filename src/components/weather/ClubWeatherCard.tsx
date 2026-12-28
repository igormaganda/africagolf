import { useEffect, useState } from 'react';
import { CloudRain, Compass, Sun, Wind } from 'lucide-react';
import { resolveListingCoords } from '../../data/geoCoords';
import { useLanguage } from '../../i18n';

interface ClubWeatherCardProps {
  clubId: string;
  city: string;
  region: string;
  bestSeason: string;
}

interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  rainProb: number;
  windMax: number;
  weatherCode: number;
}

interface WeatherData {
  currentTemp: number;
  windSpeed: number;
  windDir: number;
  rainProbToday: number;
  daily: DailyForecast[];
}

function compassDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(deg / 45) % 8];
}

function weatherLabel(code: number, isEn: boolean): string {
  if (code === 0) return isEn ? 'Clear sky' : 'Ciel dégagé';
  if (code <= 3) return isEn ? 'Partly cloudy' : 'Éclaircies';
  if (code <= 49) return isEn ? 'Hazy / Mist' : 'Brume légère';
  if (code <= 69) return isEn ? 'Light rain' : 'Averses';
  if (code <= 84) return isEn ? 'Rain showers' : 'Pluie passagère';
  return isEn ? 'Thunderstorms' : 'Orage possible';
}

export function ClubWeatherCard({ clubId, city, region, bestSeason }: ClubWeatherCardProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const coords = resolveListingCoords(clubId, city, region);
    setLoading(true);
    setError(false);

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
      `&current=temperature_2m,wind_speed_10m,wind_direction_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
      `&forecast_days=3&timezone=auto`;

    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error('weather error');
        return r.json();
      })
      .then((json) => {
        const daily: DailyForecast[] = (json.daily?.time || []).map((d: string, i: number) => ({
          date: d,
          tempMax: Math.round(json.daily.temperature_2m_max?.[i] ?? 0),
          tempMin: Math.round(json.daily.temperature_2m_min?.[i] ?? 0),
          rainProb: Math.round(json.daily.precipitation_probability_max?.[i] ?? 0),
          windMax: Math.round(json.daily.wind_speed_10m_max?.[i] ?? 0),
          weatherCode: Number(json.daily.weather_code?.[i] ?? 1),
        }));
        setData({
          currentTemp: Math.round(json.current?.temperature_2m ?? 0),
          windSpeed: Math.round(json.current?.wind_speed_10m ?? 0),
          windDir: Number(json.current?.wind_direction_10m ?? 0),
          rainProbToday: daily[0]?.rainProb ?? 0,
          daily,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [clubId, city, region]);

  const windAdvice = (wind: number) => {
    if (wind >= 28) {
      return isEn
        ? 'Strong wind — take 1 to 2 extra clubs on exposed holes.'
        : 'Vent soutenu — prévoyez 1 à 2 clubs de plus sur les trous exposés.';
    }
    if (wind >= 15) {
      return isEn
        ? 'Moderate breeze — watch coastal crosswinds.'
        : 'Brise modérée — surveillez le vent latéral sur les approches.';
    }
    return isEn
      ? 'Calm playing conditions — ideal for attacking pins.'
      : 'Conditions calmes — idéal pour jouer les drapeaux.';
  };

  return (
    <section className="bento-card rounded-3xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#BCCAC0]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335]">
            {isEn ? 'Course Weather' : 'Météo parcours en direct'}
          </p>
          <h2 className="text-lg font-extrabold text-[#092817] mt-0.5">{city}</h2>
        </div>
        <Sun className="h-5 w-5 text-[#B33F0B] shrink-0 mt-1" aria-hidden="true" />
      </div>

      {loading ? (
        <p className="text-xs text-[#37473E] py-3">
          {isEn ? 'Loading forecast…' : 'Chargement des conditions locales…'}
        </p>
      ) : error || !data ? (
        <div className="text-xs text-[#37473E] space-y-1.5">
          <p>
            {isEn
              ? 'Live weather unavailable offline. Best season to play:'
              : 'Prévisions indisponibles hors connexion. Meilleure période pour jouer :'}
          </p>
          <p className="font-bold text-[#092817]">{bestSeason}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-3">
              <p className="text-[10.5px] font-semibold text-[#55665C] uppercase">
                {isEn ? 'Temp' : 'Temp.'}
              </p>
              <p className="v2-mono text-xl font-extrabold text-[#092817] mt-0.5">
                {data.currentTemp}°C
              </p>
            </div>
            <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-3">
              <p className="text-[10.5px] font-semibold text-[#55665C] uppercase flex items-center justify-center gap-1">
                <Wind className="h-3 w-3 text-[#165335]" aria-hidden="true" />
                <span>{isEn ? 'Wind' : 'Vent'}</span>
              </p>
              <p className="v2-mono text-base font-extrabold text-[#092817] mt-1">
                {data.windSpeed} <span className="text-[10px]">km/h</span>
              </p>
              <p className="text-[10px] font-semibold text-[#165335] flex items-center justify-center gap-0.5">
                <Compass className="h-2.5 w-2.5" aria-hidden="true" />
                {compassDirection(data.windDir)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-3">
              <p className="text-[10.5px] font-semibold text-[#55665C] uppercase flex items-center justify-center gap-1">
                <CloudRain className="h-3 w-3 text-[#B33F0B]" aria-hidden="true" />
                <span>{isEn ? 'Rain' : 'Pluie'}</span>
              </p>
              <p className="v2-mono text-xl font-extrabold text-[#092817] mt-0.5">
                {data.rainProbToday}%
              </p>
            </div>
          </div>

          <p className="text-xs font-medium text-[#165335] bg-[#E5EFE8] border border-[#C6D9CC] rounded-xl px-3 py-2">
            {windAdvice(data.windSpeed)}
          </p>

          <div className="divide-y divide-[#E6ECE7] text-xs">
            {data.daily.map((d, idx) => {
              const label =
                idx === 0
                  ? isEn
                    ? 'Today'
                    : "Aujourd'hui"
                  : new Date(`${d.date}T12:00:00`).toLocaleDateString(
                      isEn ? 'en-GB' : 'fr-FR',
                      { weekday: 'short', day: 'numeric' }
                    );
              return (
                <div key={d.date} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#092817] capitalize w-20">{label}</span>
                  <span className="text-[#55665C] truncate flex-1">
                    {weatherLabel(d.weatherCode, isEn)}
                  </span>
                  <span className="v2-mono text-[#37473E]">{d.windMax} km/h</span>
                  <span className="v2-mono font-bold text-[#092817] w-16 text-right">
                    {d.tempMin}° / {d.tempMax}°
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[10.5px] text-[#55665C]">
            {isEn ? 'Source: Open-Meteo (live local coordinates)' : 'Source : Open-Meteo (coordonnées locales en direct)'}
          </p>
        </>
      )}
    </section>
  );
}
