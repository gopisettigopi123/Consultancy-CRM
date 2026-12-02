import { useState } from 'react';
import { useCompany } from '../context/CompanyContext';
import { useAuth } from '../context/AuthContext';
import CandidateProfileDrawer from '../components/ui/CandidateProfileDrawer';
import DashboardOverview from '../modules/Dashboard/components/DashboardOverview';
import DashboardSearchPanel from '../modules/Dashboard/components/DashboardSearchPanel';
import useDashboardStats from '../modules/Dashboard/hooks/useDashboardStats';

const Dashboard = () => {
  const { activeCompany } = useCompany();
  const { user } = useAuth();
  const { stats, loading } = useDashboardStats(activeCompany);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  return (
    <div className="pb-4">
      <DashboardSearchPanel
        activeCompany={activeCompany}
        totalCandidates={stats?.totalCandidates}
        onSelectCandidate={setSelectedCandidateId}
      />

      {loading ? (
        <div className="d-flex justify-content-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div>
      ) : (
        <DashboardOverview stats={stats} user={user} />
      )}

      {selectedCandidateId && (
        <CandidateProfileDrawer
          candidateId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
