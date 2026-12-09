import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-stone-100 text-stone-900"
      : "text-stone-500 hover:text-stone-900"
  }`;

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            to="/dashboard"
            className="text-sm font-semibold text-stone-900"
          >
            JobTrack
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/applications" className={linkClass}>
              Applications
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <span className="hidden text-sm text-stone-500 sm:inline">
              {user.name}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;