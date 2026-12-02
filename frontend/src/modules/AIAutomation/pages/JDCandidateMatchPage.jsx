import React, { useState, useEffect } from 'react';
import { matchJDCandidates } from '../api';
import { getRequirements } from '../../JobRequirements/api';
import AIStatusBanner from '../components/AIStatusBanner';
import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import CandidateProfileDrawer from '../../../components/ui/CandidateProfileDrawer';
import { MdPersonSearch, MdAutoAwesome } from 'react-icons/md';

const JDCandidateMatchPage = () => {
  const [requirements, setRequirements] = useState([]);
  const [requirementId, setRequirementId] = useState('');
  const [mandatorySkills, setMandatorySkills] = useState('');
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resultData, setResultData] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  useEffect(() => {
    getRequirements()
      .then(({ data }) => {
        if (data?.success) setRequirements(data.data || []);
      })
      .catch(() => {});
  }, []);

  const handleMatch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await matchJDCandidates({
        requirementId: requirementId || undefined,
        mandatorySkills: mandatorySkills || undefined,
        jdText: jdText || undefined,
      });
      if (data?.success) setResultData(data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to match candidates.');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Candidate',
      render: (m) => (
        <div style={{ cursor: 'pointer' }} onClick={() => setSelectedCandidateId(m.candidate?._id)}>
          <div className="fw-semibold text-primary">{m.candidate?.fullName}</div>
          <small className="text-muted-crm">{m.candidate?.email}</small>
        </div>
      ),
    },
    { header: 'Technology', render: (m) => m.candidate?.technology || '—' },
    { header: 'Experience', render: (m) => `${m.candidate?.experience || 0} yrs` },
    {
      header: 'Match Score',
      render: (m) => (
        <Badge
          status={m.score >= 70 ? 'Selected' : m.score >= 40 ? 'Upcoming' : 'Rejected'}
          label={`${m.score}%`}
        />
      ),
    },
    { header: 'Match Reason', accessor: 'reason' },
  ];

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdPersonSearch className="text-primary" /> AI JD-to-Candidate Matching
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Rank existing CRM candidates against a stored Job Requirement or custom skills.
          </p>
        </div>
      </div>

      <AIStatusBanner />

      <div className="crm-card mb-3">
        <form onSubmit={handleMatch}>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Select Saved Job Requirement</label>
              <select
                className="form-select"
                value={requirementId}
                onChange={(e) => setRequirementId(e.target.value)}
              >
                <option value="">-- Or Enter Custom Skills / JD Below --</option>
                {requirements.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.requirementCode} — {r.jobTitle} ({r.clientName})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Custom Skills (comma-separated)</label>
              <input
                className="form-control"
                placeholder="e.g. Java, Spring Boot, React, AWS"
                value={mandatorySkills}
                onChange={(e) => setMandatorySkills(e.target.value)}
                disabled={Boolean(requirementId)}
              />
            </div>
            {!requirementId && (
              <div className="col-12">
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Optional: paste JD text for keyword matching..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                />
              </div>
            )}
          </div>

          {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

          <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={loading}>
            {loading ? 'Matching...' : <><MdAutoAwesome /> Find Matching Candidates</>}
          </button>
        </form>
      </div>

      {resultData && (
        <div className="crm-card">
          <h6 className="fw-bold mb-3">
            Ranked Matches for {resultData.targetTitle} ({resultData.matches?.length || 0})
          </h6>
          <Table columns={columns} data={resultData.matches || []} keyField={(m) => m.candidate?._id} />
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

export default JDCandidateMatchPage;
