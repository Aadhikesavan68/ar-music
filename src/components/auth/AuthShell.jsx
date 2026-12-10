import { BrandLogo } from '../BrandLogo';

export function AuthShell({ eyebrow, title, description, children }) {
  return (
    <main className="auth-page min-h-dvh bg-[#faf5f1] p-3 text-[#443943] sm:p-6">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-[#fffdfa] shadow-[0_30px_90px_-40px_rgba(89,61,78,.32)] sm:min-h-[calc(100dvh-3rem)] sm:rounded-[36px] lg:grid-cols-[.95fr_1.05fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#fae8e5] via-[#f2eafa] to-[#e9e9fa] p-10 lg:flex xl:p-14">
          <div className="pointer-events-none absolute -right-20 top-14 h-72 w-72 rounded-full bg-white/45 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#f2bfd0]/30 blur-3xl" />
          <div className="relative"><BrandLogo /></div>
          <div className="relative max-w-md">
            <div className="mb-7 flex h-16 w-16 items-end justify-center gap-1 rounded-[22px] border border-white/80 bg-white/60 p-4 shadow-lg shadow-rose-100/60">
              {[30, 55, 38, 72, 46, 62].map((height, index) => (
                <span
                  key={height}
                  className="w-1.5 rounded-full bg-gradient-to-t from-[#d87e9a] to-[#a99be4]"
                  style={{ height: `${height}%`, animationDelay: `${index * 80}ms` }}
                />
              ))}
            </div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#bd7892]">A softer place to listen</p>
            <h2 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-[#514250] xl:text-5xl">
              Make room for the songs that feel like you.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#827382]">
              Your favorite moments, gathered in one lovely little listening space.
            </p>
          </div>
          <p className="relative text-xs font-medium text-[#a28d9d]">AR Music · Your music, your moments.</p>
        </aside>

        <section className="flex items-center justify-center px-5 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <div className="mb-9 lg:hidden"><BrandLogo /></div>
            {eyebrow && <p className="text-xs font-bold uppercase tracking-[.19em] text-[#c47a92]">{eyebrow}</p>}
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#473b46] sm:text-[2.15rem]">{title}</h1>
            {description && <p className="mt-2 text-sm leading-6 text-[#958895]">{description}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

export function AuthTextField({ id, label, error, className = '', ...props }) {
  return (
    <label htmlFor={id} className={`block text-sm font-semibold text-[#564955] ${className}`}>
      {label}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-[#443943] outline-none transition placeholder:font-normal placeholder:text-[#b6aab3] focus:ring-4 ${
          error
            ? 'border-rose-300 focus:border-rose-300 focus:ring-rose-100'
            : 'border-[#ede3e7] focus:border-[#d99aaa] focus:ring-rose-100/70'
        }`}
        {...props}
      />
      {error && <span id={`${id}-error`} className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

export function AuthAlert({ children, tone = 'error' }) {
  if (!children) return null;
  const classes = tone === 'success'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : 'border-rose-200 bg-rose-50 text-rose-800';

  return <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${classes}`}>{children}</p>;
}

export function AuthSubmitButton({ children, loading = false, ...props }) {
  const { className = '', disabled = false, ...buttonProps } = props;
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      {...buttonProps}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#df8194] via-[#d28bb1] to-[#a99be9] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_26px_-12px_rgba(197,112,151,.72)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_15px_32px_-12px_rgba(177,124,186,.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${className}`}
    >
      {loading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {children}
    </button>
  );
}

export function AuthLoadingScreen({ label = 'Restoring your listening space…' }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#faf5f1] px-5">
      <div role="status" className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 px-5 py-4 text-sm font-semibold text-[#786a76] shadow-lg shadow-rose-100/40">
        <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-[#eadde2] border-t-[#c47a92]" />
        {label}
      </div>
    </main>
  );
}
