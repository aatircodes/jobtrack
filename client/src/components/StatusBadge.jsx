const badgeStyles = {
  Applied: "bg-stone-100 text-stone-700 ring-stone-200",
  Interview: "bg-amber-50 text-amber-800 ring-amber-200",
  Selected: "bg-green-50 text-green-800 ring-green-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
};

function StatusBadge({ status }) {
  const style = badgeStyles[status] || badgeStyles.Applied;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;