"use client";
import { useEffect, useState } from 'react';
import { getToken } from '../../lib/auth';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = getToken();
        if (!token) {
          setError('Not authenticated');
          return;
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1'}/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
        setOrders(data);
      } catch (e: any) {
        setError(e?.message || 'Failed to load orders');
      }
    })();
  }, []);

  return (
    <main>
      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>My Orders</h2>
      {error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}
      <ul style={{ display: 'grid', gap: 8 }}>
        {orders.map((o: any) => (
          <li key={o.id} style={{ border: '1px solid #e5e7eb', padding: 12, borderRadius: 8 }}>
            <div><b>{o.restaurant?.name || 'Restaurant'}</b></div>
            <div>Status: {o.status}</div>
            <div>Total: {o.total}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}


