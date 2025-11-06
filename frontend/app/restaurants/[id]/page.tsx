"use client";
import { useEffect, useState } from 'react';
import { getRestaurant, getMenusByRestaurant, createOrder } from '../../../lib/api';
import RatingPrice from '../../../components/RatingPrice';
import { MapPin, Utensils, Star } from 'lucide-react';
import ReserveModal from '../../../components/ReserveModal';

export default function RestaurantPage({ params }: { params: { id: string } }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'reviews'>('overview');
  const [reserveOpen, setReserveOpen] = useState<boolean>(false);
  const [cart, setCart] = useState<Record<string, { id: string; name: string; price: number; quantity: number }>>({});
  const cartList = Object.values(cart);
  const cartQty = cartList.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cartList.reduce((s, i) => s + (Number(i.price) || 0) * i.quantity, 0);

  useEffect(() => {
    (async () => {
      try {
        const r = await getRestaurant(params.id);
        const menus = await getMenusByRestaurant(params.id);
        setRestaurant(r);
        const list = (menus || []).flatMap((m: any) => m.categories || []).flatMap((c: any) => c.items || []);
        setItems(list);
      } catch (e: any) {
        setMessage(e?.message || 'Failed to load');
      }
    })();
  }, [params.id]);

  const orderOne = async (menuItemId: string) => {
    setMessage(null);
    try {
      await createOrder({ restaurantId: params.id, type: 'dine_in', items: [{ menuItemId, quantity: 1 }] });
      setMessage('Order created!');
    } catch (e: any) {
      setMessage(e?.message || 'Failed to create order');
    }
  };

  const addToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev[item.id];
      const nextQty = (existing?.quantity || 0) + 1;
      return {
        ...prev,
        [item.id]: { id: item.id, name: item.name, price: Number(item.price) || 0, quantity: nextQty },
      };
    });
  };

  const changeQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: { ...existing, quantity: nextQty } };
    });
  };

  const placeOrder = async () => {
    if (cartList.length === 0) return;
    setMessage(null);
    try {
      await createOrder({
        restaurantId: params.id,
        type: 'dine_in',
        items: cartList.map((c) => ({ menuItemId: c.id, quantity: c.quantity })),
      });
      setCart({});
      setMessage('Order created!');
    } catch (e: any) {
      setMessage(e?.message || 'Failed to create order');
    }
  };

  return (
    <div>
      {/* Hero cover full-width */}
      <section className="relative rounded-none overflow-hidden text-white mx-[calc(50%-50vw)] mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          aria-hidden="true"
          src={restaurant?.coverImageUrl || `https://picsum.photos/seed/cover-${params.id}/1600/600`}
          alt="restaurant-cover"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-[#6A1B9A]/80 to-[#7B1FA2]/70" />
        <div className="relative px-5 py-10 sm:px-10 sm:py-14 max-w-6xl mx-auto">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{restaurant?.name || 'Restaurant'}</h2>
            <div className="flex flex-wrap items-center gap-3">
              <RatingPrice rating={restaurant?.avgRating || 4.6} price={restaurant?.priceRange || 2} />
              {restaurant?.address && (
                <div className="inline-flex items-center gap-1 text-sm text-white/90"><MapPin className="w-4 h-4" />{restaurant.address}</div>
              )}
              {restaurant?.cuisineTypes?.length ? (
                <div className="inline-flex items-center gap-2 text-xs">
                  {restaurant.cuisineTypes.slice(0,3).map((c: string) => (
                    <span key={c} className="px-2 py-0.5 bg-white/20 rounded-full">{c}</span>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button onClick={()=>setReserveOpen(true)} className="px-4 py-2 bg-white text-gray-900 rounded-md font-medium inline-flex items-center gap-2"><Utensils className="w-4 h-4" />Rezervă masă</button>
              <button className="px-4 py-2 bg-accent text-white rounded-md font-medium">Comandă</button>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-gray-100 mb-4">
        <div className="flex items-center gap-6 text-sm">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'menu', label: 'Menu' },
            { key: 'reviews', label: 'Reviews' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as any)}
              className={`py-3 -mb-px border-b-2 ${activeTab===t.key ? 'border-primary text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {message && (
        <div className={`mb-3 ${message.includes('Failed') ? 'text-red-600' : 'text-green-600'}`}>{message}</div>
      )}

      {activeTab === 'overview' && (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 mb-2">{restaurant?.description || 'Fără descriere.'}</p>
          {restaurant?.openingHours && (
            <p className="text-gray-600">Program: {restaurant.openingHours}</p>
          )}
        </div>
      )}

      {activeTab === 'menu' && (
        <div>
          <h3 className="text-lg font-semibold my-3">Menu</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item: any) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-sm transition">
                <div className="font-semibold">{item.name}</div>
                <div className="text-sm text-gray-500">{item.description}</div>
                <div className="mt-2">Price: {item.price} RON</div>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => orderOne(item.id)} className="px-3 py-1.5 border border-gray-800 rounded-md hover:bg-gray-50">Order 1x</button>
                  <button onClick={() => addToCart(item)} className="px-3 py-1.5 bg-primary text-white rounded-md">Add</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="text-sm text-gray-600">Reviews vor veni în curând.</div>
      )}

      <ReserveModal open={reserveOpen} onClose={()=>setReserveOpen(false)} restaurantId={params.id} />

      {cartList.length > 0 && (
        <div className="fixed bottom-4 left-0 right-0">
          <div className="container">
            <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between">
              <div className="text-sm">
                <span className="font-semibold">{cartQty} items</span>
                <span className="mx-2 text-gray-400">•</span>
                <span className="font-semibold">{cartTotal.toFixed(2)} RON</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setCart({})} className="px-3 py-2 text-sm border border-gray-200 rounded-md">Clear</button>
                <button onClick={placeOrder} className="px-4 py-2 text-sm bg-accent text-white rounded-md">Place order</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


