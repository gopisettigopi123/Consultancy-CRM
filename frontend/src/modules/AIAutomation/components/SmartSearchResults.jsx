import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import { MdPersonSearch } from 'react-icons/md';

const SmartSearchResults = ({ resultData, onSelectCandidate }) => {
  if (!resultData) return null;

  const columns = [
    {
      header: 'Candidate',
      render: (candidate) => (
        <div style={{ cursor: 'pointer' }} onClick={() => onSelectCandidate(candidate._id)}>
          <div className="fw-semibold text-primary">{candidate.fullName}</div>
          <small className="text-muted-crm">{candidate.email}</small>
        </div>
      ),
    },
    { header: 'Technology', accessor: 'technology' },
    { header: 'Experience', render: (candidate) => `${candidate.experience} yr${candidate.experience !== 1 ? 's' : ''}` },
    { header: 'Location', render: (candidate) => candidate.location || '—' },
    { header: 'Pipeline Stage', render: (candidate) => <Badge status="mock" label={candidate.stage} /> },
    { header: 'Submissions', render: (candidate) => candidate.submissionCount ?? 0 },
  ];

  return (
    <div className="crm-card">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdPersonSearch className="text-primary" /> Matching Candidates ({resultData.total})
          </h6>
          <small className="text-muted-crm">
            Parser: {resultData.modelUsed} {resultData.cached ? '(cached)' : ''}
            {resultData.parsedFilters?.technologies?.length > 0 && ` • Tech: ${resultData.parsedFilters.technologies.join(', ')}`}
            {resultData.parsedFilters?.minExperience ? ` • Min Exp: ${resultData.parsedFilters.minExperience}+ yrs` : ''}
            {resultData.parsedFilters?.availabilityStage ? ` • Stage: ${resultData.parsedFilters.availabilityStage}` : ''}
          </small>
        </div>
      </div>
      <Table columns={columns} data={resultData.candidates || []} keyField="_id" />
    </div>
  );
};

export default SmartSearchResults;
