function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-stone-200 border-l-4 border-l-brand-500 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-stone-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-stone-900">
        {value}
      </p>
    </div>
  );
}

export default StatCard;