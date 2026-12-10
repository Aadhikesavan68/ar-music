import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordField({
  id,
  label,
  error,
  value,
  onChange,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label htmlFor={id} className="block text-sm font-semibold text-[#564955]">
      {label}
      <span className={`mt-2 flex rounded-2xl border bg-white transition focus-within:ring-4 ${
        error
          ? 'border-rose-300 focus-within:border-rose-300 focus-within:ring-rose-100'
          : 'border-[#ede3e7] focus-within:border-[#d99aaa] focus-within:ring-rose-100/70'
      }`}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 rounded-l-2xl bg-transparent px-4 py-3 text-sm font-medium text-[#443943] outline-none placeholder:font-normal placeholder:text-[#b6aab3]"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="rounded-r-2xl px-4 text-[#9a8996] transition hover:text-[#bd718b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
      {error && <span id={`${id}-error`} className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}
