"use client";
import { Sparkles, Percent, Ticket } from 'lucide-react';

export default function PromoBanner() {
  const items = [
    { icon: <Percent className="w-4 h-4" />, text: "-20% azi la parteneri DineOut" },
    { icon: <Ticket className="w-4 h-4" />, text: "Voucher welcome pentru utilizatori noi" },
    { icon: <Sparkles className="w-4 h-4" />, text: "Recomandări AI pe gustul tău" },
    { icon: <Percent className="w-4 h-4" />, text: "Happy Hour • 17:00–19:00" },
  ];

  // Duplicate list to create seamless marquee loop
  const loop = [...items, ...items];

  return (
    <div className="rounded-xl bg-gradient-to-r from-primary via-primary-600 to-primary-700 mb-6 text-white">
      <div className="py-2 marquee-container">
        <div className="marquee-track px-4">
          {loop.map((it, i) => (
            <div key={i} className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-white/10 rounded-full px-3 py-1 whitespace-nowrap border border-white/20">
              <span className="text-white">{it.icon}</span>
              <span>{it.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


