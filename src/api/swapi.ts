import { Starship } from '../types/starship';

const BASE_URL = 'https://swapi.tech/api';
const CACHE_DURATION = 10 * 60 * 1000;
const MAX_CACHE_SIZE = 100;

const detailsCache = new Map<string, { data: Starship; timestamp: number }>();
const responseCache = new Map<string, { data: PaginatedResponse<Starship>; timestamp: number }>();
let allStarshipsCache: { data: Starship[]; timestamp: number } | null = null;

export interface PaginatedResponse<T> {
  data: T[];
  nextUrl: string | null;
  hasNextPage: boolean;
}

interface SWAPITechResponse {
  message: string;
  total_records?: number;
  total_pages?: number;
  previous: string | null;
  next: string | null;
  results?: Array<{
    uid: string;
    name: string;
    url: string;
  }>;
}

interface StarshipDetailResponse {
  message: string;
  result: {
    properties: {
      name: string;
      cost_in_credits: string;
      model: string;
      manufacturer: string;
      length: string;
      crew: string;
      passengers: string;
      cargo_capacity: string;
      consumables: string;
      hyperdrive_rating: string;
      MGLT: string;
      starship_class: string;
    };
    description: string;
    _id: string;
    uid: string;
    __v: number;
  };
}

const fetchStarshipDetails = async (url: string, name: string): Promise<Starship> => {
  const cached = detailsCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  if (detailsCache.size >= MAX_CACHE_SIZE) {
    const firstKey = detailsCache.keys().next().value;
    if (firstKey) detailsCache.delete(firstKey);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!res.ok) {
      return { name, cost_in_credits: 'unknown' };
    }
    
    const json: StarshipDetailResponse = await res.json();
    const starship: Starship = {
      name: json.result.properties.name,
      cost_in_credits: json.result.properties.cost_in_credits,
    };

    detailsCache.set(url, { data: starship, timestamp: Date.now() });
    return starship;
  } catch (error) {
    return { name, cost_in_credits: 'unknown' };
  }
};

const fetchStarshipsFromAPI = async (fetchUrl: string): Promise<PaginatedResponse<Starship>> => {
  const cached = responseCache.get(fetchUrl);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const res = await fetch(fetchUrl, {
      headers: { 'Accept': 'application/json' },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`);
    }

    const json: SWAPITechResponse = await res.json();

    if (!json.results || json.results.length === 0) {
      const emptyResponse = { data: [], nextUrl: null, hasNextPage: false };
      responseCache.set(fetchUrl, { data: emptyResponse, timestamp: Date.now() });
      return emptyResponse;
    }

    const starshipsPromises = json.results.map(item => 
      fetchStarshipDetails(item.url, item.name)
    );
    
    const results = await Promise.allSettled(starshipsPromises);
    
    const starships = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }
      return {
        name: json.results![index].name,
        cost_in_credits: 'unknown',
      };
    });

    const response: PaginatedResponse<Starship> = {
      data: starships,
      nextUrl: json.next,
      hasNextPage: json.next !== null,
    };
    
    responseCache.set(fetchUrl, { data: response, timestamp: Date.now() });
    return response;
  } catch (error) {
    throw new Error('Failed to load starships. Please check your connection and try again.');
  }
};

export const fetchStarships = async (
  url?: string
): Promise<PaginatedResponse<Starship>> => {
  const fetchUrl = url || `${BASE_URL}/starships?page=1&limit=10`;
  return fetchStarshipsFromAPI(fetchUrl);
};

const fetchAllStarships = async (): Promise<Starship[]> => {
  if (allStarshipsCache && Date.now() - allStarshipsCache.timestamp < CACHE_DURATION) {
    return allStarshipsCache.data;
  }

  const allStarships: Starship[] = [];
  const pages = [1, 2, 3];
  
  try {
    const results = await Promise.allSettled(
      pages.map(page => fetchStarshipsFromAPI(`${BASE_URL}/starships?page=${page}&limit=10`))
    );
    
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        allStarships.push(...result.value.data);
      }
    });
  } catch (error) {
    // Silently fail, return whatever data we got
  }

  allStarshipsCache = { data: allStarships, timestamp: Date.now() };
  return allStarships;
};

export const searchStarships = async (
  query: string,
  url?: string
): Promise<PaginatedResponse<Starship>> => {
  if (!query.trim()) {
    return { data: [], nextUrl: null, hasNextPage: false };
  }

  if (url) {
    return fetchStarshipsFromAPI(url);
  }

  const allStarships = await fetchAllStarships();
  const searchTerm = query.toLowerCase();
  const filtered = allStarships.filter(ship => 
    ship.name.toLowerCase().includes(searchTerm)
  );

  return {
    data: filtered.slice(0, 10),
    nextUrl: null,
    hasNextPage: false,
  };
};