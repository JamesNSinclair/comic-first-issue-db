"use client";

export function GenreFilter({
  genres,
  value,
  onChange
}: {
  genres: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm font-bold text-white outline-none light:border-black/10 light:bg-white light:text-ink"
    >
      <option value="">All genres</option>
      {genres.map((genre) => (
        <option key={genre} value={genre}>
          {genre}
        </option>
      ))}
    </select>
  );
}
