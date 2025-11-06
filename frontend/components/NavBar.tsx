"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { clearToken, getToken } from '../lib/auth';

export default function NavBar() {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(!!getToken());
  }, []);

  const logout = () => {
    clearToken();
    setAuthed(false);
    window.location.href = '/';
  };

  return (
    <nav className="flex items-center gap-3 text-sm">
      <Link href="/" className="hover:text-gray-700">Restaurants</Link>
      {authed ? (
        <div className="flex items-center gap-3">
          <Link href="/orders" className="hover:text-gray-700">My Orders</Link>
          <button onClick={logout} className="border border-gray-200 rounded-md px-3 py-1 hover:bg-gray-50">Logout</button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Link href="/login" className="hover:text-gray-700">Login</Link>
          <Link href="/register" className="border border-gray-200 rounded-md px-3 py-1 hover:bg-gray-50">Register</Link>
        </div>
      )}
    </nav>
  );
}


