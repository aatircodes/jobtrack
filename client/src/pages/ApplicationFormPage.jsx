import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import ApplicationForm from "../components/ApplicationForm";

function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Edit mode: load the record before the form is shown
  useEffect(() => {
    if (!id) {
      return;
    }

    api
      .get(`/applications/${id}`)
      .then((res) => {
        setApplication(res.data.application);
      })
      .catch((err) => {
        setLoadError(
          err.response?.data?.message || "Could not load the application"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleSubmit = async (data) => {
    setError("");
    setSubmitting(true);

    try {
      const res = isEdit
        ? await api.put(`/applications/${id}`, data)
        : await api.post("/applications", data);

      navigate("/applications", { state: { message: res.data.message } });
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEdit ? "Edit application" : "Add application"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {isEdit
            ? "Update the details or move this application to a new status."
            : "Record a job you have applied to."}
        </p>

        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          {loading && <p className="text-sm text-stone-500">Loading...</p>}

          {!loading && loadError && (
            <div>
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {loadError}
              </div>
              <Link
                to="/applications"
                className="mt-4 inline-block text-sm font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700"
              >
                Back to applications
              </Link>
            </div>
          )}

          {!loading && !loadError && (
            <ApplicationForm
              application={application}
              onSubmit={handleSubmit}
              submitting={submitting}
              error={error}
            />
          )}
        </div>
      </main>
    </>
  );
}

export default ApplicationFormPage;