import React, { useState } from 'react';
import { runSmartSearch } from '../api';
import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import CandidateProfileDrawer from '../../../components/ui/CandidateProfileDrawer';
import { MdManageSearch, MdAutoAwesome, MdPersonSearch } from 'react-icons/md';

const SmartSearchPage = () => {
  const { activeCompany } = useCompany();
  const [query, setQuery] = useState('');
  const [technology, setTechnology] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [location, setLocation] = useState('');
  const [availabilityStage, setAvailabilityStage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resultData, setResultData] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await runSmartSearch({
        query,
        technology,
        minExperience,
        location,
        availabilityStage,
        company: activeCompany,
      });
      if (data?.success) {
        setResultData(data.data);
        setRefreshCount((c) => c + 1);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Smart search failed.');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Candidate',
      render: (c) => (
        <div style={{ cursor: 'pointer' }} onClick={() => setSelectedCandidateId(c._id)}>
          <div className="fw-semibold text-primary">{c.fullName}</div>
          <small className="text-muted-crm">{c.email}</small>
        </div>
      ),
    },
    { header: 'Technology', accessor: 'technology' },
    { header: 'Experience', render: (c) => `${c.experience} yr${c.experience !== 1 ? 's' : ''}` },
    { header: 'Location', render: (c) => c.location || '—' },
    { header: 'Pipeline Stage', render: (c) => <Badge status="mock" label={c.stage} /> },
    { header: 'Submissions', render: (c) => c.submissionCount ?? 0 },
  ];

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdManageSearch className="text-primary" /> Smart Candidate Search
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Search existing CRM candidates using natural language (e.g., &ldquo;Java developers with 5+ years in marketing&rdquo;).
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="crm-card mb-3">
        <form onSubmit={handleSearch}>
          <div className="row g-2 mb-3">
            <div className="col-12 col-lg-9">
              <input
                type="text"
                className="form-control"
                placeholder='Ask in plain English, e.g. "React or Node candidates with 4+ years experience in marketing"...'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="col-12 col-lg-3">
              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" /> Searching...
                  </>
                ) : (
                  <>
                    <MdAutoAwesome /> Smart Search
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="row g-2">
            <div className="col-6 col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Technology override..."
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-3">
              <input
                type="number"
                min="0"
                className="form-control form-control-sm"
                placeholder="Min experience (yrs)..."
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-3">
              <select
                className="form-select form-select-sm"
                value={availabilityStage}
                onChange={(e) => setAvailabilityStage(e.target.value)}
              >
                <option value="">Any Pipeline Stage</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Training">In Training</option>
                <option value="Mock">Mock Interview</option>
                <option value="Marketing">Active Marketing</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Placed">Placed / Selected</option>
              </select>
            </div>
          </div>
        </form>

        {error && <div className="alert alert-danger py-2 px-3 mt-3 mb-0" style={{ fontSize: '0.82rem' }}>{error}</div>}
      </div>

      {resultData && (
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

export default SmartSearchPage;
