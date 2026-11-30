export default function Splash() {
  return (
    <div className="grid min-h-screen-d place-items-center bg-[#0a0b10] px-6">
      <div className="flex flex-col items-center">
        <div className="relative grid h-24 w-24 place-items-center">
          <div className="absolute inset-0 rounded-full border-4 border-white/10" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-emerald-400" />
          <span className="text-4xl">🏍️</span>
        </div>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">
          Rider <span className="text-emerald-400">Tracker</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Expense &amp; Earnings</p>
        <div className="mt-8 flex gap-1.5" aria-label="Loading">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 [animation-delay:200ms]" />
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 [animation-delay:400ms]" />
        </div>
      </div>
    </div>
  );
}
