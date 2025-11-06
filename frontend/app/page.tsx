"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getRestaurants } from '../lib/api';
import RatingPrice from '../components/RatingPrice';
import FilterBar from '../components/FilterBar';
import PromoBanner from '../components/PromoBanner';
import { MapPin, Calendar, Clock } from 'lucide-react';

export default function Page() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [query, setQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('');
  const [selectedPrice, setSelectedPrice] = useState<number | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(restaurants.length === 0);
      setError(null);
      try {
        const hasFilters = !!((query && query.trim() !== '') || selectedCuisine || selectedPrice != null);
        const res = await (hasFilters
          ? getRestaurants({
              query: query || undefined,
              cuisineTypes: selectedCuisine ? [selectedCuisine] : undefined,
              priceRange: selectedPrice,
            })
          : getRestaurants());
        setRestaurants(res?.data || res || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    // small debounce
    const t = setTimeout(load, 250);
    return () => { clearTimeout(t); controller.abort(); };
  }, [query, selectedCuisine, selectedPrice]);

  const cuisines = Array.from(new Set((restaurants || []).flatMap((r: any) => r.cuisineTypes || []))).slice(0, 8);
  const priceChips = [1,2,3,4];

  return (
    <main>
      <section className="relative rounded-none overflow-hidden mb-8 text-white mx-[calc(50%-50vw)]">
        {/* Background image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          aria-hidden="true"
          src="https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1600&auto=format&fit=crop"
          alt="hero-bg"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Overlay gradient with brand */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-[#6A1B9A]/80 to-[#7B1FA2]/70" />
        <div className="relative px-5 py-10 sm:px-10 sm:py-14 max-w-6xl mx-auto">
          <div className="mb-3 inline-flex items-center gap-2 bg-white/15 text-white rounded-full px-3 py-1 text-xs">
            <span className="font-medium">Oferte azi</span>
            <span className="opacity-90">Reduceri până la -20%</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-2 tracking-tight">Mănâncă în oraș cu FoodieGo</h2>
          <p className="text-sm text-white/90 mb-6">Găsește mese libere și prinde oferte la nota de plată.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 bg-white/95 text-gray-900 rounded-md px-3 py-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search restaurants, city..." className="w-full outline-none bg-transparent" />
            </div>
            <div className="flex items-center gap-2 bg-white/95 text-gray-900 rounded-md px-3 py-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input placeholder="Date" className="w-full outline-none bg-transparent" />
            </div>
            <div className="flex items-center gap-2 bg-white/95 text-gray-900 rounded-md px-3 py-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <input placeholder="Time" className="w-full outline-none bg-transparent" />
            </div>
          </div>
        </div>
      </section>

      <PromoBanner />

      <FilterBar
        query={query}
        setQuery={setQuery}
        selectedCuisine={selectedCuisine}
        setSelectedCuisine={setSelectedCuisine}
        selectedPrice={selectedPrice}
        setSelectedPrice={setSelectedPrice}
        cuisines={cuisines}
      />
      {error && <div className="text-red-600 mb-2">Error: {error}</div>}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-gray-100 overflow-hidden">
              <div className="aspect-video bg-gray-100 animate-pulse" />
              <div className="h-20 bg-white" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {restaurants.map((r: any) => (
            <Link key={r.id} href={`/restaurants/${r.id}`} className="group rounded-2xl overflow-hidden bg-white border border-gray-100 hover:shadow-2xl transition">
              <div className="relative aspect-video">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.coverImageUrl || `https://picsum.photos/seed/${r.id}/640/360`} alt={r.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {typeof r.discountPercent === 'number' && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] rounded-full bg-primary text-white border border-white/30">-{r.discountPercent}% azi</span>
                )}
                <div className="absolute bottom-2 left-2 drop-shadow">
                  <RatingPrice rating={4.6} price={r.priceRange || 2} />
                </div>
                <div className="absolute top-2 right-2 hidden sm:flex gap-2">
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-white/90 text-gray-900 border border-gray-200">Open now</span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-white/90 text-gray-900 border border-gray-200">Reservations</span>
                </div>
              </div>
              <div className="p-4">
                <div className="font-semibold text-base mb-0.5 tracking-tight">{r.name}</div>
                <div className="text-sm text-gray-600 line-clamp-2 mb-2">{r.description || 'No description'}</div>
                <div className="text-xs text-gray-600 flex flex-wrap gap-1 mb-3">
                  {(r.cuisineTypes || []).slice(0,3).map((c:string) => (
                    <span key={c} className="px-2 py-0.5 border border-gray-200 rounded-full">{c}</span>
                  ))}
                </div>
                {/* Thumbnails row under price/tags */}
                <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://picsum.photos/seed/${r.id}-a/300/200`} alt="thumb-1" className="w-full h-16 object-cover hover:opacity-90 transition" />
                  <img src={`https://picsum.photos/seed/${r.id}-b/300/200`} alt="thumb-2" className="w-full h-16 object-cover hover:opacity-90 transition" />
                  <img src={`https://picsum.photos/seed/${r.id}-c/300/200`} alt="thumb-3" className="w-full h-16 object-cover hover:opacity-90 transition" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Bucharest · 2.1 km</span>
                  <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold">View menu →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10 border-t border-gray-100 py-8 text-sm text-gray-600">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>© {new Date().getFullYear()} FoodieGo — rezervări și comenzi</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-900">Despre</a>
            <a href="#" className="hover:text-gray-900">Termeni</a>
            <a href="#" className="hover:text-gray-900">Confidențialitate</a>
          </div>
        </div>
      </div>
    </main>
  );
}


