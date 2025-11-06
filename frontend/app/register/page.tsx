"use client";
import { useState } from 'react';
import { setToken } from '../../lib/auth';

export default function RegisterPage() {
  const [email, setEmail] = useState('demo@test.ro');
  const [password, setPassword] = useState('Test123!');
  const [firstName, setFirstName] = useState('Demo');
  const [lastName, setLastName] = useState('User');
  const [role, setRole] = useState<'customer' | 'restaurant_owner'>('customer');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, firstName, lastName, role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setToken(data.accessToken);
      window.location.href = '/';
    } catch (e: any) {
      setError(e?.message || 'Register failed');
    }
  };

  return (
    <main>
      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Register</h2>
      {error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <select value={role} onChange={e => setRole(e.target.value as any)} style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }}>
          <option value="customer">Customer</option>
          <option value="restaurant_owner">Restaurant Owner</option>
        </select>
        <button type="submit" style={{ padding: '8px 12px', border: '1px solid #111827', borderRadius: 6 }}>Register</button>
      </form>
    </main>
  );
}


