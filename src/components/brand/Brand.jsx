export function Monogram({ className = 'size-12' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none">
      <path
        d="M16 86V16h46M16 48h24"
        stroke="var(--tinta)"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M50 40h36M68 40v36" stroke="var(--acento)" strokeWidth="13" strokeLinecap="round" />
      <circle cx="68" cy="86" r="10" stroke="var(--acento)" strokeWidth="7" />
    </svg>
  );
}

export default function Brand({ className = 'text-2xl' }) {
  return (
    <span className={`flex items-center gap-3 font-bold ${className}`}>
      <Monogram className="size-[1.6em]" />
      <span>
        Fuel <span className="text-acento">Tracker</span>
      </span>
    </span>
  );
}
