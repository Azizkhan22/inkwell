// Initials avatar with a stable color per user. No client JS needed.

const COLORS = [
  "bg-[#e6ecf3] text-[#2d4b78]", // ink blue
  "bg-[#e4ece2] text-[#3d5a3a]", // sage
  "bg-[#f3e8d4] text-[#7a5418]", // ochre
  "bg-[#f4e2dc] text-[#8a3b2a]", // clay
  "bg-[#e0ecee] text-[#2f5d63]", // teal
  "bg-[#ebe3ee] text-[#5b3d6b]", // plum
] as const;

const SIZES = {
  sm: "size-7 text-xs",
  md: "size-10 text-sm",
} as const;

function colorFor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

type AvatarProps = {
  name: string;
  seed: string;
  size?: keyof typeof SIZES;
};

export function Avatar({ name, seed, size = "md" }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${SIZES[size]} ${colorFor(seed)}`}
    >
      {initialsOf(name)}
    </span>
  );
}
