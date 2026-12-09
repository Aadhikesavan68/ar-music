import { useState } from 'react';
import { X } from 'lucide-react';

export const PLAYLIST_COVERS = [
  { id: 'rose', className: 'from-rose-300 via-pink-400 to-orange-300' },
  { id: 'lavender', className: 'from-violet-300 via-purple-400 to-indigo-400' },
  { id: 'peach', className: 'from-orange-200 via-rose-300 to-pink-400' },
  { id: 'mint', className: 'from-teal-200 via-emerald-300 to-cyan-400' },
  { id: 'sunshine', className: 'from-amber-200 via-orange-300 to-rose-300' },
  { id: 'ocean', className: 'from-sky-300 via-blue-400 to-violet-400' },
];

export function PlaylistDialog({ playlist, onClose, onSave }) {
  const [name, setName] = useState(playlist?.name || '');
  const [description, setDescription] = useState(playlist?.description || '');
  const [cover, setCover] = useState(playlist?.cover || 'rose');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Give your playlist a name to continue.');
      return;
    }
    onSave({ name: trimmedName, description: description.trim(), cover });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#29222a]/35 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[28px] border border-white/80 bg-[#fffdfa] p-6 shadow-[0_28px_90px_-28px_rgba(74,49,66,.35)] sm:p-8"
        aria-labelledby="playlist-dialog-title"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-rose-500">
              Your collection
            </p>
            <h2 id="playlist-dialog-title" className="mt-1 text-2xl font-bold tracking-tight text-[#322b35]">
              {playlist ? 'Edit playlist' : 'Create playlist'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-[#8b818b] hover:bg-[#f5edf0] hover:text-[#322b35]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="mb-4 block text-sm font-semibold text-[#514751]">
          Playlist name
          <input
            autoFocus
            maxLength={50}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            placeholder="A little bit of everything"
            className="mt-2 w-full rounded-xl border border-[#e9dfe4] bg-white px-4 py-3 text-sm text-[#322b35] outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>

        <label className="mb-5 block text-sm font-semibold text-[#514751]">
          Description <span className="font-normal text-[#a69ba4]">· optional</span>
          <textarea
            rows={2}
            maxLength={140}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Set the mood for this collection"
            className="mt-2 w-full resize-none rounded-xl border border-[#e9dfe4] bg-white px-4 py-3 text-sm text-[#322b35] outline-none transition placeholder:text-[#b6abb4] focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
          />
        </label>

        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold text-[#514751]">Choose a cover</legend>
          <div className="flex flex-wrap gap-3">
            {PLAYLIST_COVERS.map(({ id, className }) => (
              <button
                key={id}
                type="button"
                onClick={() => setCover(id)}
                aria-label={`${id} cover`}
                aria-pressed={cover === id}
                className={`h-10 w-10 rounded-xl bg-gradient-to-br ${className} transition ${
                  cover === id ? 'ring-2 ring-[#514751] ring-offset-2' : 'hover:scale-105'
                }`}
              />
            ))}
          </div>
        </fieldset>

        {error && <p role="alert" className="mt-4 text-sm font-medium text-rose-600">{error}</p>}

        <button type="submit" className="mt-7 w-full rounded-full bg-gradient-to-r from-[#e87991] via-[#d887b8] to-[#a99be9] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(212,119,155,.75)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(178,124,186,.7)] active:translate-y-0">
          {playlist ? 'Save changes' : 'Create playlist'}
        </button>
      </form>
    </div>
  );
}
