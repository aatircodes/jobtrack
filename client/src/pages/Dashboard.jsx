import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { formatDate, getToday } from "../utils/date";

const primaryButtonClass =
  "inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700";

// One group of follow-ups (overdue, due today or upcoming)
function FollowUpGroup({ title, items, titleClass }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className={`text-sm font-semibold ${titleClass}`}>
        {title} ({items.length})
      </h3>
      <ul className="mt-2 divide-y divide-stone-200 rounded-md border border-stone-200">
        {items.map((item) => (
          <li
            key={item._id}
            className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
          >
            <div>
              <Link
                to={`/applications/${item._id}/edit`}
                className="font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700"
              >
                {item.company}
              </Link>
              <span className="text-stone-500"> - {item.position}</span>
            </div>
            <span className="whitespace-nowrap tabular-nums text-stone-700">
              {formatDate(item.followUpDate)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    api
      .get("/dashboard/summary", { params: { today: getToday() } })
      .then((res) => {
        if (!ignore) {
          setSummary(res.data);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Could not load the dashboard"
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <Link to="/applications/new" className={primaryButtonClass}>
            Add application
          </Link>
        </div>

        {loading && <p className="mt-6 text-sm text-stone-500">Loading...</p>}

        {!loading && error && (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && summary && (
          <div className="mt-6 space-y-8">
            {/* Statistic cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <StatCard label="Total" value={summary.total} />
              <StatCard label="Applied" value={summary.byStatus.Applied} />
              <StatCard label="Interview" value={summary.byStatus.Interview} />
              <StatCard label="Selected" value={summary.byStatus.Selected} />
              <StatCard label="Rejected" value={summary.byStatus.Rejected} />
            </div>

            {/* Selection rate */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm text-stone-500">Selection rate</p>
                <p className="text-2xl font-semibold tabular-nums tracking-tight">
                  {summary.selectionRate}%
                </p>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${summary.selectionRate}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-stone-500">
                {summary.byStatus.Selected} of {summary.total} applications
                selected
              </p>
            </div>

            {/* Follow-ups */}
            <section>
              <h2 className="text-base font-semibold">Follow-ups</h2>
              <div className="mt-3 space-y-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                <FollowUpGroup
                  title="Overdue"
                  items={summary.followUps.overdue}
                  titleClass="text-red-700"
                />
                <FollowUpGroup
                  title="Due today"
                  items={summary.followUps.today}
                  titleClass="text-stone-900"
                />
                <FollowUpGroup
                  title="Upcoming (next 7 days)"
                  items={summary.followUps.upcoming}
                  titleClass="text-stone-900"
                />

                {summary.followUps.overdue.length === 0 &&
                  summary.followUps.today.length === 0 &&
                  summary.followUps.upcoming.length === 0 && (
                    <div>
                      <p className="text-sm font-medium text-stone-900">
                        No follow-ups scheduled
                      </p>
                      <p className="mt-1 text-sm text-stone-500">
                        Reminders cover Applied and Interview applications that
                        have a follow-up date.
                      </p>
                    </div>
                  )}
              </div>
            </section>

            {/* Recent applications */}
            <section>
              <h2 className="text-base font-semibold">Recent applications</h2>

              {summary.recentApplications.length === 0 ? (
                <div className="mt-3 rounded-lg border border-stone-200 bg-white px-6 py-10 text-center">
                  <p className="font-medium text-stone-900">
                    No applications yet
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    Add the first job you have applied to.
                  </p>
                  <Link
                    to="/applications/new"
                    className={`${primaryButtonClass} mt-4`}
                  >
                    Add application
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
                    <table className="min-w-full text-left text-sm">
                      <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                        <tr>
                          <th className="px-4 py-3">Company</th>
                          <th className="px-4 py-3">Position</th>
                          <th className="px-4 py-3">Applied date</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {summary.recentApplications.map((application) => (
                          <tr key={application._id} className="hover:bg-stone-50">
                            <td className="px-4 py-3 font-medium text-stone-900">
                              {application.company}
                            </td>
                            <td className="px-4 py-3 text-stone-700">
                              {application.position}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 tabular-nums text-stone-700">
                              {formatDate(application.appliedDate)}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={application.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Link
                    to="/applications"
                    className="mt-3 inline-block text-sm font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700"
                  >
                    View all applications
                  </Link>
                </>
              )}
            </section>
          </div>
        )}
      </main>
    </>
  );
}

export default Dashboard;