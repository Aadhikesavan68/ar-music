export function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ee9ba5] via-[#d988b3] to-[#a89be4] shadow-[0_8px_24px_-4px_rgba(208,126,160,.45)] ring-1 ring-white/80">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 18V6l11-2v12" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="17" cy="16" r="3" />
        </svg>
        <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-transparent to-white/30" />
      </div>

      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-[#4b3947] via-[#79566e] to-[#cb778e] bg-clip-text text-transparent">
              AR Music
            </span>
          </div>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b38a9c]">
            Your music, your moments
          </span>
        </div>
      )}
    </div>
  );
}
