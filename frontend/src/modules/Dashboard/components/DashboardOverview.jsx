import { Link } from 'react-router-dom';
import {
  MdSchool,
  MdCheckCircle,
  MdCancel,
  MdCampaign,
  MdSend,
  MdManageAccounts,
  MdSecurity,
  MdTrendingUp,
  MdPayments,
  MdAssignmentInd,
  MdPeople,
  MdQuiz,
  MdBusiness,
} from 'react-icons/md';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';
import StatsChart from '../../../components/ui/StatsChart';
import DashboardQuickLink from './DashboardQuickLink';
import { PRIMARY_STAT_CARDS } from '../constants';

const DashboardOverview = ({ stats, user }) => (
  <>
    <div className="row g-3">
      {PRIMARY_STAT_CARDS.map((card) => (
        <div key={card.key} className="col-6 col-sm-4 col-md-3 col-xl">
          <Card icon={card.icon} value={stats?.[card.key]} label={card.label} colorClass={card.color} />
        </div>
      ))}
    </div>

    {stats && (
      <div className="row g-3 mt-1">
        <div className="col-12 col-xl-5">
          <StatsChart
            type="area"
            title="Submission Trends (Last 6 Months)"
            data={stats.monthlyStats}
            dataKey="submissions"
            nameKey="month"
          />
        </div>
        <div className="col-12 col-xl-3">
          <StatsChart
            type="pie"
            title="Candidate Pipeline"
            data={stats.distribution}
            dataKey="value"
            nameKey="name"
            height={220}
          />
        </div>
        <div className="col-12 col-xl-4">
          <StatsChart
            type="bar"
            title="Candidates by Technology"
            data={stats.techBreakdown}
            dataKey="count"
            nameKey="name"
          />
        </div>
      </div>
    )}

    <div className="row g-3 mt-1">
      <div className="col-12 col-lg-4">
        <div className="crm-card h-100">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
            <MdSchool size={18} className="text-primary" /> Training &amp; Mocks
          </h6>
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Active Training Records</span>
              <span className="fw-bold">{stats?.candidatesInTraining || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Total Mock Interviews</span>
              <span className="fw-bold">{stats?.totalMocks || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>
                <MdCheckCircle size={14} className="text-success me-1" />Passed
              </span>
              <Badge status="Selected" label={`${stats?.mocksPassed || 0} passed`} />
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>
                <MdCancel size={14} className="text-danger me-1" />Failed
              </span>
              <Badge status="Rejected" label={`${stats?.mocksFailed || 0} failed`} />
            </div>
            <div className="d-flex justify-content-between align-items-center border-top pt-2">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Avg. Mock Score</span>
              <span className="fw-bold text-primary" style={{ fontSize: '1.1rem' }}>{stats?.avgMockScore || '0'}<span className="text-muted-crm fw-normal" style={{ fontSize: '0.7rem' }}>/10</span></span>
            </div>
          </div>
          <div className="d-flex gap-2 mt-3">
            <Link to="/training" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px', width: '5px' }}>Training →</Link>
            <Link to="/mocks" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px', width: '5px' }}>Mocks →</Link>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-4">
        <div className="crm-card h-100">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
            <MdCampaign size={18} className="text-primary" /> Marketing &amp; Vendors
          </h6>
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Candidates in Marketing</span>
              <span className="fw-bold">{stats?.candidatesInMarketing || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Total Vendor Partners</span>
              <span className="fw-bold">{stats?.totalVendors || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Vendor Submissions</span>
              <Badge status="Submitted" label={`${stats?.totalMarketingSubmissions || 0} total`} />
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Total Submissions</span>
              <span className="fw-bold">{stats?.totalSubmissions || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center border-top pt-2">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Selected / Rejected</span>
              <div className="d-flex gap-2">
                <Badge status="Selected" label={stats?.selectedCount || 0} />
                <Badge status="Rejected" label={stats?.rejectedCount || 0} />
              </div>
            </div>
          </div>
          <div className="d-flex gap-2 mt-3">
            <Link to="/marketing" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Marketing →</Link>
            <Link to="/vendors" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Vendors →</Link>
            <Link to="/submissions" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Submissions →</Link>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-4">
        {stats?.submissionBreakdown?.length > 0 ? (
          <StatsChart
            type="pie"
            title="Submission Status Breakdown"
            data={stats.submissionBreakdown}
            dataKey="value"
            nameKey="name"
            height={220}
          />
        ) : (
          <div className="crm-card h-100 d-flex align-items-center justify-content-center">
            <div className="text-center text-muted-crm">
              <MdSend size={40} className="mb-2 opacity-50" />
              <div style={{ fontSize: '0.8rem' }}>No submissions data yet</div>
            </div>
          </div>
        )}
      </div>
    </div>

    <div className="row g-3 mt-1">
      <div className="col-12 col-lg-4">
        <div className="crm-card h-100">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
            <MdSecurity size={18} className="text-primary" /> Admin &amp; User Management
          </h6>
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>
                <MdManageAccounts size={14} className="me-1" />Registered Users
              </span>
              <span className="fw-bold">{stats?.totalUsers || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>
                <MdSecurity size={14} className="me-1" />Active Roles
              </span>
              <span className="fw-bold">{stats?.totalRoles || 0}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>
                <MdTrendingUp size={14} className="me-1" />Today's Submissions
              </span>
              <Badge status="Selected" label={`${stats?.totalSubmissionsToday || 0} today`} />
            </div>
            <div className="d-flex justify-content-between align-items-center border-top pt-2">
              <span className="text-muted-crm" style={{ fontSize: '0.8rem' }}>Current User</span>
              <div className="d-flex align-items-center gap-2">
                <div className="user-avatar" style={{ width: 22, height: 22, fontSize: '0.6rem' }}>{user?.name?.charAt(0)}</div>
                <span className="fw-bold" style={{ fontSize: '0.8rem' }}>{user?.role?.name || 'User'}</span>
              </div>
            </div>
          </div>
          <div className="d-flex gap-2 mt-3">
            <Link to="/users" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Users →</Link>
            <Link to="/permissions" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Roles →</Link>
            <Link to="/system-logs" className="btn-primary-crm flex-fill text-center text-decoration-none" style={{ fontSize: '0.75rem', padding: '6px' }}>Logs →</Link>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-8">
        <div className="crm-card h-100">
          <h6 className="fw-bold mb-3" style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
            ⚡ Quick Navigate — All Modules
          </h6>
          <div className="row g-2">
            <div className="col-6 col-md-4"><DashboardQuickLink to="/candidates" icon={<MdPeople />} label="Candidates" count={`${stats?.totalCandidates || 0} total`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/training" icon={<MdSchool />} label="Training" count={`${stats?.candidatesInTraining || 0} active`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/mocks" icon={<MdQuiz />} label="Mock Interviews" count={`${stats?.totalMocks || 0} conducted`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/marketing" icon={<MdCampaign />} label="Marketing" count={`${stats?.candidatesInMarketing || 0} active`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/vendors" icon={<MdBusiness />} label="Vendors" count={`${stats?.totalVendors || 0} partners`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/submissions" icon={<MdSend />} label="Submissions" count={`${stats?.totalSubmissions || 0} total`} /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/employees" icon={<MdAssignmentInd />} label="HR - Employees" count="View directory" /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/payroll" icon={<MdPayments />} label="HR - Payroll" count="View payroll" /></div>
            <div className="col-6 col-md-4"><DashboardQuickLink to="/balance" icon={<MdPayments />} label="Account &amp; Finance" count="View details" /></div>
          </div>
        </div>
      </div>
    </div>
  </>
);

export default DashboardOverview;
