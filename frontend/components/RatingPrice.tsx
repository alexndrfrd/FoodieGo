export default function RatingPrice({ rating = 4.6, price = 2 }: { rating?: number; price?: number }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-white">
        <span>★</span>
        <span>{rating.toFixed(1)}</span>
      </span>
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 text-gray-900 border border-gray-200">
        {'$'.repeat(price)}
      </span>
    </div>
  );
}



