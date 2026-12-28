export function Placeholder({ label, className = '' }: { label: string; className?: string }) {
  return <div className={`placeholder ${className}`}><span>PLACEHOLDER: {label}</span></div>;
}
