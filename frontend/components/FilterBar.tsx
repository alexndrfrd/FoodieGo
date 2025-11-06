"use client";
export default function FilterBar({
  query,
  setQuery,
  selectedCuisine,
  setSelectedCuisine,
  selectedPrice,
  setSelectedPrice,
  cuisines
}: any) {
  const priceChips = [1,2,3,4];
  return (
    <div className="sticky top-[64px] z-20 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-100 dark:border-gray-800 py-3 mb-4">
      <div className="container flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants, dishes, city..."
            className="w-full sm:w-2/3 border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white/80 backdrop-blur"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500 mr-1">Cuisine:</span>
          {['Italian','Romanian','Asian','Burger','Pizza', ...cuisines.filter((c:string)=>!['Italian','Romanian','Asian','Burger','Pizza'].includes(c))].slice(0,8).map((c:string) => (
            <button
              key={c}
              onClick={() => setSelectedCuisine(selectedCuisine === c ? '' : c)}
              className={`px-3 py-1 rounded-full text-sm border ${selectedCuisine===c ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900'}`}
            >{c}</button>
          ))}
          <button onClick={() => setSelectedCuisine('')} className="px-3 py-1 rounded-full text-sm border border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900">Clear</button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 mr-1">Price:</span>
          {priceChips.map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPrice(selectedPrice === p ? undefined : p)}
              className={`px-3 py-1 rounded-full text-sm border ${selectedPrice===p ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900'}`}
            >{'$'.repeat(p)}</button>
          ))}
          <button onClick={() => setSelectedPrice(undefined)} className="px-3 py-1 rounded-full text-sm border border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900">Clear</button>
        </div>
      </div>
    </div>
  );
}



