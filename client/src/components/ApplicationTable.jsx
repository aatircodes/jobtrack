import { useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/date";

const emptyCell = <span className="text-stone-400">-</span>;

// applications: array from the API. onDelete(id): the page sends the DELETE request.
function ApplicationTable({ applications, onDelete }) {
  // Id of the row currently asking "Delete this application?"
  const [confirmingId, setConfirmingId] = useState(null);

  const handleConfirmDelete = (id) => {
    setConfirmingId(null);
    onDelete(id);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-500">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Position</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Applied date</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Follow-up date</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {applications.map((application) => (
            <tr
              key={application._id}
              className={
                confirmingId === application._id
                  ? "bg-red-50"
                  : "hover:bg-stone-50"
              }
            >
              <td className="px-4 py-3 font-medium text-stone-900">
                {application.company}
              </td>
              <td className="px-4 py-3 text-stone-700">
                {application.position}
              </td>
              <td className="px-4 py-3 text-stone-700">
                {application.location || emptyCell}
              </td>
              <td className="whitespace-nowrap px-4 py-3 tabular-nums text-stone-700">
                {formatDate(application.appliedDate)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={application.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 tabular-nums text-stone-700">
                {application.followUpDate
                  ? formatDate(application.followUpDate)
                  : emptyCell}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                {confirmingId === application._id ? (
                  <div className="flex items-center gap-3">
                    <span className="text-stone-700">
                      Delete this application?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleConfirmDelete(application._id)}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700"
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      className="text-xs font-medium text-stone-500 transition-colors hover:text-stone-900"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/applications/${application._id}/edit`}
                      className="font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(application._id)}
                      className="font-medium text-stone-500 transition-colors hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ApplicationTable;