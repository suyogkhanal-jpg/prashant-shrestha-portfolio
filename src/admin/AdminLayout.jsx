import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Share2,
  UserRound,
  Wrench,
  FolderKanban,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { signOutAdmin } from "../services/authService.js";

const navigation = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profile", icon: UserRound },
  { to: "/admin/experience", label: "Experience", icon: BriefcaseBusiness },
  { to: "/admin/skills", label: "Skills", icon: Wrench },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/education", label: "Education", icon: GraduationCap },
  {
    to: "/admin/certifications",
    label: "Certifications",
    icon: Award,
  },
  { to: "/admin/social-links", label: "Social links", icon: Share2 },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setSignOutError("");
    setIsSigningOut(true);

    try {
      await signOutAdmin();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Sign-out failed unexpectedly.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <main className="admin-layout">
      <header className="admin-layout-header">
        <div>
          <Link className="admin-brand" to="/">
            <span className="brand-mark">PS</span>
            <span>Prashant Shrestha</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <p className="admin-eyebrow">Private workspace</p>
          <p className="admin-dashboard-user">
            Signed in as <strong>{user?.email}</strong>
          </p>
        </div>
        <div className="admin-layout-actions">
          <Link className="admin-link" to="/">
            View portfolio <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <LogOut size={16} aria-hidden="true" />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </header>

      {signOutError && (
        <p className="admin-alert" role="alert">
          {signOutError}
        </p>
      )}

      <div className="admin-layout-body">
        <nav className="admin-side-nav" aria-label="Admin sections">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              className={({ isActive }) =>
                `admin-nav-link${isActive ? " is-active" : ""}`
              }
              end={end}
              key={to}
              to={to}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-layout-content">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
