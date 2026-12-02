import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';

const JDCandidateMatchResults = ({ resultData, onSelectCandidate }) => {
  if (!resultData) return null;

  const columns = [
    {
      header: 'Candidate',
      render: (match) => (
        <div style={{ cursor: 'pointer' }} onClick={() => onSelectCandidate(match.candidate?._id)}>
          <div className="fw-semibold text-primary">{match.candidate?.fullName}</div>
          <small className="text-muted-crm">{match.candidate?.email}</small>
        </div>
      ),
    },
    { header: 'Technology', render: (match) => match.candidate?.technology || '—' },
    { header: 'Experience', render: (match) => `${match.candidate?.experience || 0} yrs` },
    {
      header: 'Match Score',
      render: (match) => (
        <Badge
          status={match.score >= 70 ? 'Selected' : match.score >= 40 ? 'Upcoming' : 'Rejected'}
          label={`${match.score}%`}
        />
      ),
    },
    { header: 'Match Reason', accessor: 'reason' },
  ];

  return (
    <div className="crm-card">
      <h6 className="fw-bold mb-3">
        Ranked Matches for {resultData.targetTitle} ({resultData.matches?.length || 0})
      </h6>
      <Table columns={columns} data={resultData.matches || []} keyField={(match) => match.candidate?._id} />
    </div>
  );
};

export default JDCandidateMatchResults;
