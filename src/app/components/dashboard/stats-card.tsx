// src/app/components/dashboard/stats-card.tsx

interface StatsCardProps {
  title: string;
  value: number;
}

export default function StatsCard({ title, value }: StatsCardProps) {
  return (
    <div className="bg-surface p-6 rounded-lg shadow border border-border">
      <h2 className="text-xl font-semibold text-text-secondary mb-2">{title}</h2>
      <p className="text-4xl font-bold text-primary-DEFAULT">{value}</p>
    </div>
  );
}
