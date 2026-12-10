import { useState } from "react";
import { Link } from "react-router-dom";
import { getToday } from "../utils/date";

const inputClass =
  "mt-1.5 block h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600";

const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];
const JOB_TYPES = ["On-site", "Hybrid", "Remote"];

// Stored dates arrive as ISO strings; the first 10 characters are YYYY-MM-DD
function toDateInput(value) {
  return value ? value.slice(0, 10) : "";
}

// application is passed in edit mode and left out in add mode
function ApplicationForm({ application, onSubmit, submitting, error }) {
  const [company, setCompany] = useState(application?.company || "");
  const [position, setPosition] = useState(application?.position || "");
  const [location, setLocation] = useState(application?.location || "");
  const [jobType, setJobType] = useState(application?.jobType || "");
  const [appliedDate, setAppliedDate] = useState(
    application ? toDateInput(application.appliedDate) : getToday()
  );
  const [status, setStatus] = useState(application?.status || "Applied");
  const [followUpDate, setFollowUpDate] = useState(
    toDateInput(application?.followUpDate)
  );
  const [formError, setFormError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!company.trim() || !position.trim()) {
      setFormError("Company and position are required");
      return;
    }
    if (!appliedDate) {
      setFormError("Applied date is required");
      return;
    }

    // Empty optional fields are sent as empty strings. The server drops them
    // on create and removes them from the record on update.
    onSubmit({
      company: company.trim(),
      position: position.trim(),
      location: location.trim(),
      jobType,
      appliedDate,
      status,
      followUpDate,
    });
  };

  const shownError = formError || error;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {shownError && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {shownError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="text-sm font-medium">
            Company
          </label>
          <input
            id="company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="position" className="text-sm font-medium">
            Position
          </label>
          <input
            id="position"
            type="text"
            placeholder="e.g. Java Developer"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="location" className="text-sm font-medium">
            Location <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <input
            id="location"
            type="text"
            placeholder="City, region or Remote"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="jobType" className="text-sm font-medium">
            Job type <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <select
            id="jobType"
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className={inputClass}
          >
            <option value="">Not specified</option>
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="appliedDate" className="text-sm font-medium">
            Applied date
          </label>
          <input
            id="appliedDate"
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="followUpDate" className="text-sm font-medium">
            Follow-up date{" "}
            <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <input
            id="followUpDate"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-stone-200 pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-md bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : application
              ? "Save changes"
              : "Add application"}
        </button>
        <Link
          to="/applications"
          className="inline-flex h-10 items-center rounded-md border border-stone-300 px-4 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default ApplicationForm;