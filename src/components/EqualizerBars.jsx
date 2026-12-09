export function EqualizerBars({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`inline-flex items-end justify-center gap-[2px] ${className}`}
      aria-hidden="true"
    >
      <span className="eq-bar w-[3px] h-full rounded-full bg-purple-400" />
      <span className="eq-bar w-[3px] h-3/4 rounded-full bg-violet-300" />
      <span className="eq-bar w-[3px] h-full rounded-full bg-fuchsia-400" />
      <span className="eq-bar w-[3px] h-2/3 rounded-full bg-purple-400" />
    </span>
  );
}
