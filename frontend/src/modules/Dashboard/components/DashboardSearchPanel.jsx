import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MdSearch,
  MdFilterList,
  MdLocationOn,
  MdMessage,
  MdContentCopy,
  MdCheck,
} from 'react-icons/md';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Table from '../../../components/ui/Table';
import { copyToClipboard } from '../../../utils/clipboard';
import useDashboardCandidateSearch from '../hooks/useDashboardCandidateSearch';

const DashboardSearchPanel = ({ activeCompany, totalCandidates, onSelectCandidate }) => {
  const {
    searchName,
    setSearchName,
    searchTech,
    setSearchTech,
    searchLoc,
    setSearchLoc,
    results,
    isSearching,
  } = useDashboardCandidateSearch(activeCompany);
  const [copiedId, setCopiedId] = useState(null);
  const hasSearch = searchName || searchTech || searchLoc;

  const handleCopy = (candidate) => {
    const row = [
      candidate.fullName, candidate.email, candidate.phoneNumber,
      candidate.whatsappNumber || 'N/A', candidate.technology,
      `${candidate.experience} yr${candidate.experience !== 1 ? 's' : ''}`,
      candidate.location || 'N/A',
      candidate.drivingLicense?.length > 0 ? candidate.drivingLicense.join(', ') : 'None',
    ].join('\t');
    copyToClipboard(row).then((success) => {
      if (success) {
        setCopiedId(candidate._id);
        setTimeout(() => setCopiedId(null), 2000);
      } else {
        alert('Could not copy. Please try again.');
      }
    });
  };

  const columns = [
    {
      header: 'Name',
      render: (candidate) => (
        <div style={{ cursor: 'pointer' }} onClick={() => onSelectCandidate(candidate._id)}>
          <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{candidate.fullName}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{candidate.email}</div>
        </div>
      ),
    },
    { header: 'Phone', accessor: 'phoneNumber' },
    { header: 'Technology', accessor: 'technology' },
    { header: 'Exp', render: (candidate) => `${candidate.experience} yr${candidate.experience !== 1 ? 's' : ''}` },
    { header: 'Location', render: (candidate) => <Badge status="mock" label={candidate.location || '—'} className="badge-mock" /> },
    {
      header: 'Actions',
      render: (candidate) => (
        <div className="d-flex align-items-center gap-2">
          {candidate.whatsappNumber ? (
            <a href={`https://wa.me/${candidate.whatsappNumber.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" style={{ color: '#25D366' }}>
              <MdMessage size={18} />
            </a>
          ) : null}
          <Button
            variant="icon"
            onClick={() => handleCopy(candidate)}
            icon={copiedId === candidate._id ? <MdCheck color="var(--success)" /> : <MdContentCopy />}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="page-header mb-3 d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-2">
        <div style={{ flexShrink: 0 }}>
          <h5 className="fw-bold mb-0">Dashboard: <span className="text-primary">{activeCompany}</span> <span className="text-muted-crm ms-2">({totalCandidates || 0})</span></h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.78rem' }}>Comprehensive recruitment pipeline analytics</p>
        </div>
        <div className="d-flex flex-wrap gap-2 align-items-center" style={{ flex: 1, maxWidth: '700px' }}>
          <div className="search-wrapper" style={{ flex: 1, minWidth: '130px' }}>
            <MdSearch className="search-icon" />
            <input placeholder="Name..." value={searchName} onChange={(event) => setSearchName(event.target.value)} className="py-1" style={{ fontSize: '0.82rem' }} />
          </div>
          <div className="search-wrapper" style={{ flex: 1, minWidth: '130px' }}>
            <MdFilterList className="search-icon" />
            <input placeholder="Technology..." value={searchTech} onChange={(event) => setSearchTech(event.target.value)} className="py-1" style={{ fontSize: '0.82rem' }} />
          </div>
          <div className="search-wrapper" style={{ flex: 1, minWidth: '130px' }}>
            <MdLocationOn className="search-icon" />
            <input placeholder="Location..." value={searchLoc} onChange={(event) => setSearchLoc(event.target.value)} className="py-1" style={{ fontSize: '0.82rem' }} />
          </div>
        </div>
      </div>

      {hasSearch && (
        <div className="crm-card mb-4 border-primary">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0 text-primary fw-bold" style={{ fontSize: '0.9rem' }}><MdSearch className="me-2" /> Live Search Results</h6>
            {isSearching && <div className="spinner-border spinner-border-sm text-primary" />}
          </div>
          <Table columns={columns} data={results} keyField="_id" />
          <div className="text-center mt-2 border-top pt-2">
            <small className="text-muted-crm" style={{ fontSize: '0.75rem' }}>
              Showing top 5 matches. Visit <Link to="/candidates" className="text-primary fw-bold">Candidates Menu</Link> for full list.
            </small>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardSearchPanel;
