import useAdminDashboardStats from "../hooks/useAdminDashboardStats.js";
import { isLocalDataMode } from "../services/dataProvider.js";

const statCards = [
  ["profiles", "Profile records"],
  ["experience", "Experience entries"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["education", "Education records"],
  ["certifications", "Certifications & achievements"],
  ["messages", "Total messages"],
  ["newMessages", "New messages"],
];

export default function AdminOverviewPage() {
  const { stats, error, isLoading, retry } = useAdminDashboardStats();

  return (
    <section className="admin-content-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Private workspace</p>
          <h2>Dashboard overview</h2>
          <p>Manage your portfolio content and review its current records.</p>
        </div>
        {isLocalDataMode() && (
          <p className="admin-unsaved-note" role="note">
            Local demo mode: this dashboard is not protected by server-side
            authentication. Content and messages are stored only in this browser.
          </p>
        )}
      </div>

      <section className="admin-overview" aria-labelledby="admin-stats-title">
        <div className="admin-section-heading">
          <div>
            <h3 id="admin-stats-title">Current records</h3>
          </div>
        </div>

        {isLoading && (
          <p className="admin-inline-status" aria-live="polite" aria-busy="true">
            Loading dashboard statistics…
          </p>
        )}
        {error && (
          <div className="admin-data-error" role="alert">
            <p>{error}</p>
            <button
              className="admin-button admin-button-secondary"
              type="button"
              onClick={retry}
            >
              Retry statistics
            </button>
          </div>
        )}
        {!isLoading && !error && stats && (
          <dl className="admin-stat-grid">
            {statCards.map(([key, label]) => (
              <div className="admin-stat-card" key={key}>
                <dt>{label}</dt>
                <dd>{stats[key]}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <div className="admin-next-stage">
        <p className="admin-eyebrow">Content management</p>
        <h3>Keep your portfolio accurate</h3>
        <p>
          New entries remain unpublished until you choose to make them visible
          on the public portfolio.
        </p>
      </div>
    </section>
  );
}
