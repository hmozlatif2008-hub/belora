import { useEffect, useState } from 'react';

const CACHE_KEY = 'belora_city_photo_cache_v2';
const CACHE_TTL = 1000 * 60 * 60 * 24 * 30;
const pendingPhotos = new Map();

const articleTitles = {
  fes: 'Fez',
  'el-jadida': 'El Jadida',
  'ksar-el-kebir': 'Ksar el-Kebir',
  'ben-guerir': 'Benguerir',
  smara: 'Es-Semara',
  laayoune: 'Laayoune',
  safi: 'Safi, Morocco',
  dakhla: 'Dakhla, Western Sahara',
  tata: 'Tata, Morocco',
  'el-kelaa-des-sraghna': 'El Kelaa des Sraghna',
  'al-hoceima': 'Al Hoceima'
};

function slugify(value) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // The photo can still be used for this session when storage is unavailable.
  }
}

function photoFromSummary(summary) {
  const thumbnail = summary?.thumbnail?.source || summary?.originalimage?.source;
  const original = summary?.originalimage?.source || thumbnail;
  if (!thumbnail || !original) return null;

  const pathName = new URL(thumbnail).pathname.split('/').pop().replace(/^\d+px-/, '');
  const fileName = decodeURIComponent(pathName).replaceAll('_', ' ');

  return {
    image: thumbnail,
    largeImage: original,
    sourcePage: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName)}`,
    alt: `${summary.title} city view`
  };
}

async function searchCommonsPhoto(cityName) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: `${cityName} Morocco`,
    gsrnamespace: '6',
    gsrlimit: '10',
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '1200',
    format: 'json',
    origin: '*'
  });
  try {
    const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    if (!response.ok) return null;
    const data = await response.json();
    const page = Object.values(data.query?.pages || {}).find(item => item.imageinfo?.[0]?.thumburl || item.imageinfo?.[0]?.url);
    const imageInfo = page?.imageinfo?.[0];
    if (!page || !imageInfo) return null;
    return {
      image: imageInfo.thumburl || imageInfo.url,
      largeImage: imageInfo.thumburl || imageInfo.url,
      sourcePage: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replaceAll(' ', '_'))}`,
      alt: `${cityName} city view`
    };
  } catch {
    return null;
  }
}

async function loadCityPhoto(cityName) {
  const slug = slugify(cityName);
  const cached = readCache()[slug];
  if (cached && Date.now() - cached.savedAt < CACHE_TTL) return cached.photo;

  const title = articleTitles[slug] || cityName;
  const candidates = [...new Set([title, `${cityName}, Morocco`])];
  for (const candidate of candidates) {
    const page = encodeURIComponent(candidate.replaceAll(' ', '_'));
    try {
      const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${page}`, {
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) continue;
      const summary = await response.json();
      if (summary.type === 'disambiguation') continue;
      const photo = photoFromSummary(summary);
      if (!photo) continue;

      const cache = readCache();
      cache[slug] = { photo, savedAt: Date.now() };
      saveCache(cache);
      return photo;
    } catch {
      // Try the next article title; the page can still render without a city photo.
    }
  }
  const searchedPhoto = await searchCommonsPhoto(cityName);
  if (!searchedPhoto) return null;
  const cache = readCache();
  cache[slug] = { photo: searchedPhoto, savedAt: Date.now() };
  saveCache(cache);
  return searchedPhoto;
}

export function useCityPhoto(cityName, enabled = true) {
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    let active = true;
    setPhoto(null);
    if (!cityName || !enabled) return () => { active = false; };

    const key = slugify(cityName);
    if (!pendingPhotos.has(key)) pendingPhotos.set(key, loadCityPhoto(cityName));
    pendingPhotos.get(key)
      .then(result => { if (active) setPhoto(result); })
      .catch(() => { if (active) setPhoto(null); });

    return () => { active = false; };
  }, [cityName, enabled]);

  return photo;
}
