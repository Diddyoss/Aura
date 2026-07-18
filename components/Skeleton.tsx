/** Shimmer placeholder — always give it the exact final dimensions (no CLS). */
export default function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}
