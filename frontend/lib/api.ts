const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1';

import { getToken } from './auth';

async function http(path: string, init?: RequestInit) {
  const token = typeof window !== 'undefined' ? getToken() : null;
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {})
    },
    cache: 'no-store'
  });
  const contentType = res.headers.get('content-type') || '';
  if (res.status === 204) return undefined;
  const text = await res.text();
  if (!res.ok) {
    // surface backend error message if present
    const msg = text ? text : '';
    throw new Error(`HTTP ${res.status}${msg ? `: ${msg}` : ''}`);
  }
  if (!text) return undefined;
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  }
  return text as any;
}

export async function getRestaurants(params?: { query?: string; city?: string; cuisineTypes?: string[]; priceRange?: number; skip?: number; take?: number }) {
  const hasFilters = !!(params && (
    (params.query && params.query.trim() !== '') ||
    (params.city && params.city.trim() !== '') ||
    (params.cuisineTypes && params.cuisineTypes.length) ||
    (params.priceRange != null) ||
    (params.skip != null) ||
    (params.take != null)
  ));
  if (!hasFilters) {
    return http('/restaurants');
  }
  const qs = new URLSearchParams();
  if (params.query) qs.set('query', params.query);
  if (params.city) qs.set('city', params.city);
  if (params.priceRange != null) qs.set('priceRange', String(params.priceRange));
  if (params.cuisineTypes && params.cuisineTypes.length) {
    params.cuisineTypes.forEach((c) => qs.append('cuisineTypes', c));
  }
  if (params.skip != null) qs.set('skip', String(params.skip));
  if (params.take != null) qs.set('take', String(params.take));
  return http(`/restaurants/search?${qs.toString()}`);
}

export async function getRestaurant(id: string) {
  return http(`/restaurants/${id}`);
}

export async function getMenusByRestaurant(restaurantId: string) {
  return http(`/menus/restaurant/${restaurantId}`);
}

export async function createOrder(body: any) {
  return http('/orders', { method: 'POST', body: JSON.stringify(body) });
}

export async function createReservation(body: {
  restaurantId: string;
  reservationTime: string; // ISO string
  partySize: number;
  tableId?: string;
  specialRequests?: string;
  notes?: string;
}) {
  return http('/reservations', { method: 'POST', body: JSON.stringify(body) });
}


