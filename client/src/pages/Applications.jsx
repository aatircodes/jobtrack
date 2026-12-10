import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import ApplicationTable from "../components/ApplicationTable";

const controlClass =
  "h-10 rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600";

const primaryButtonClass =
  "inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700";

function Applications() {
  const location = useLocation();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [actionError, setActionError] = useState("");
  // Message passed from the add/edit page after a successful save
  const [message, setMessage] = useState(location.state?.message || "");

  // search is what the user types; debouncedSearch is what is sent to the server
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");

  // Clear the router state so the message does not come back after a refresh
  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state?.message, navigate]);

  // Wait 400ms after the last keystroke before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch the list whenever the search, status or sort changes
  useEffect(() => {
    let ignore = false;

    api
      .get("/applications", {
        params: { search: debouncedSearch, status, sort },
      })
      .then((res) => {
        if (!ignore) {
          setApplications(res.data.applications);
          setFetchError("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setApplications([]);
          setFetchError(
            err.response?.data?.message || "Could not load your applications"
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    // A newer request has started, so this response must not be used
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, status, sort]);

  const handleDelete = async (id) => {
    setActionError("");
    setMessage("");

    try {
      const res = await api.delete(`/applications/${id}`);
      setApplications((current) => current.filter((item) => item._id !== id));
      setMessage(res.data.message);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Could not delete the application"
      );
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
  };

  const filtersActive = debouncedSearch !== "" || status !== "";
  const shownError = actionError || fetchError;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">
            Applications
          </h1>
          <Link to="/applications/new" className={primaryButtonClass}>
            Add application
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-3 shadow-sm sm:flex-row">
          <input
            type="text"
            aria-label="Search by company or position"
            placeholder="Search by company or position"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${controlClass} sm:flex-1`}
          />
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={controlClass}
          >
            <option value="">All statuses</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            aria-label="Sort by applied date"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={controlClass}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div className="mt-6 space-y-4">
          {message && (
            <div
              role="status"
              className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
            >
              {message}
            </div>
          )}

          {shownError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {shownError}
            </div>
          )}

          {loading && <p className="text-sm text-stone-500">Loading...</p>}

          {!loading && !fetchError && applications.length > 0 && (
            <ApplicationTable
              applications={applications}
              onDelete={handleDelete}
            />
          )}

          {!loading && !fetchError && applications.length === 0 && (
            <div className="rounded-xl border border-stone-200 bg-white px-6 py-12 text-center shadow-sm">
              {filtersActive ? (
                <>
                  <p className="font-medium text-stone-900">
                    No applications match your search
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    Try a different search or status.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="mt-4 text-sm font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700"
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default Applications;