"use client";
import { useState } from 'react';
import { setToken } from '../../lib/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('owner@test.ro');
  const [password, setPassword] = useState('Test123!');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setToken(data.accessToken);
      window.location.href = '/';
    } catch (e: any) {
      setError(e?.message || 'Login failed');
    }
  };

  return (
    <main>
      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Login</h2>
      {error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" style={{ padding: 8, border: '1px solid #e5e7eb', borderRadius: 6 }} />
        <button type="submit" style={{ padding: '8px 12px', border: '1px solid #111827', borderRadius: 6 }}>Login</button>
      </form>
    </main>
  );
}


