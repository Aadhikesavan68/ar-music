import { AudioLines } from 'lucide-react';
import { EqualizerBars } from './EqualizerBars';

function PatternOverlay({ pattern }) {
  if (pattern === 'rings') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-white/30" />
        <div className="absolute -right-2 -top-2 h-20 w-20 rounded-full border border-purple-200/25" />
        <div className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-purple-300/15 blur-2xl" />
      </div>
    );
  }
  if (pattern === 'orbs') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35">
        <div className="absolute right-2 top-3 h-20 w-20 rounded-full bg-white/15 blur-xl" />
        <div className="absolute bottom-2 left-3 h-24 w-24 rounded-full bg-purple-400/20 blur-xl" />
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/65 to-transparent" />
      <div className="absolute -left-5 top-5 h-24 w-24 rotate-45 rounded-3xl border border-white/20" />
    </div>
  );
}

export function AlbumArt({
  song,
  size = 'md',
  isPlaying = false,
  showTitle = true,
  className = '',
}) {
  if (!song) return null;

  const sizeClasses = {
    xs: 'h-10 w-10 rounded-lg',
    sm: 'h-12 w-12 rounded-xl',
    md: 'w-full aspect-square rounded-2xl',
    lg: 'h-44 w-44 sm:h-52 sm:w-52 rounded-3xl',
  };

  const isCompact = size === 'xs' || size === 'sm';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${song.gradient} ring-1 ring-inset ring-white/15 select-none flex flex-col justify-between ${sizeClasses[size] || sizeClasses.md} ${className}`}
      style={{
        boxShadow: isPlaying
          ? `0 18px 40px -10px ${song.glowColor}`
          : '0 12px 28px -12px rgba(0, 0, 0, 0.75)',
      }}
    >
      <PatternOverlay pattern={song.pattern} />

      {/* Glass sheen & depth */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/50 via-transparent to-white/15" />

      {isCompact ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          {isPlaying ? (
            <EqualizerBars className="h-4 w-4" />
          ) : (
            <AudioLines className="h-4 w-4 text-white/85" />
          )}
        </div>
      ) : (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
              {isPlaying ? (
                <>
                  <EqualizerBars className="h-2.5 w-3" />
                  <span>Playing</span>
                </>
              ) : (
                <span>{song.tag}</span>
              )}
            </span>
            <AudioLines className="h-4 w-4 text-white/60" />
          </div>

          {showTitle && (
            <div className="mt-auto pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-purple-200/75">
                AR Music
              </p>
              <h4
                className={`font-bold leading-tight tracking-tight text-white drop-shadow-sm ${
                  size === 'lg' ? 'text-xl sm:text-2xl mt-1' : 'text-lg sm:text-xl mt-0.5'
                }`}
              >
                {song.title}
              </h4>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
