"use client";
import { useState } from 'react';
import { createReservation } from '../lib/api';

export default function ReserveModal({
  open,
  onClose,
  restaurantId,
}: {
  open: boolean;
  onClose: () => void;
  restaurantId: string;
}) {
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState<string>('19:00');
  const [partySize, setPartySize] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!open) return null;

  const onSubmit = async () => {
    setError(null); setSuccess(null); setLoading(true);
    try {
      const iso = new Date(`${date}T${time}:00`).toISOString();
      await createReservation({ restaurantId, reservationTime: iso, partySize });
      setSuccess('Rezervare creată!');
    } catch (e: any) {
      setError(e?.message || 'Rezervarea a eșuat');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl w-[90vw] max-w-md p-5 shadow-xl">
        <div className="text-lg font-semibold mb-4">Rezervă o masă</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-xs text-gray-600">Data</label>
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="text-xs text-gray-600">Ora</label>
            <input type="time" value={time} onChange={(e)=>setTime(e.target.value)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="text-xs text-gray-600">Persoane</label>
            <input type="number" min={1} value={partySize} onChange={(e)=>setPartySize(Number(e.target.value)||1)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
          </div>
        </div>
        {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
        {success && <div className="text-sm text-green-600 mb-2">{success}</div>}
        <div className="flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-3 py-2 rounded-md border border-gray-200">Închide</button>
          <button onClick={onSubmit} disabled={loading} className="px-4 py-2 rounded-md bg-primary text-white disabled:opacity-50">
            {loading ? 'Se trimite...' : 'Confirmă rezervarea'}
          </button>
        </div>
      </div>
    </div>
  );
}


