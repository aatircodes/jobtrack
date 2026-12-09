function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-stone-900">
        {value}
      </p>
    </div>
  );
}

export default StatCard;