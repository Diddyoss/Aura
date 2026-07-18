interface Props {
  children: React.ReactNode;
  className?: string;
}

/** Serif section heading over a fading gold hairline. */
export default function SectionHeading({ children, className = "" }: Props) {
  return (
    <div className={`mb-4 ${className}`}>
      <h2 className="font-display text-lg tracking-display text-ink">{children}</h2>
      <div className="gold-rule mt-2" />
    </div>
  );
}
