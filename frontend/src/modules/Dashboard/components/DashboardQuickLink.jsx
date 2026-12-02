import { Link } from 'react-router-dom';
import { MdArrowForward } from 'react-icons/md';

const DashboardQuickLink = ({ to, icon, label, count }) => (
  <Link to={to} className="text-decoration-none">
    <div className="crm-card h-100 d-flex align-items-center gap-3 dashboard-quick-link"
      style={{ padding: '12px 16px', cursor: 'pointer', transition: 'all 0.2s ease' }}>
      <div className="stat-icon purple" style={{ width: 36, height: 36, fontSize: '1rem', flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="fw-bold" style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{label}</div>
        {count !== undefined && <div className="text-muted-crm" style={{ fontSize: '0.7rem' }}>{count}</div>}
      </div>
      <MdArrowForward size={16} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
    </div>
  </Link>
);

export default DashboardQuickLink;
