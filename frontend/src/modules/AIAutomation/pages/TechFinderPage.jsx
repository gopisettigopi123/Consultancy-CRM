import React, { useState, useEffect } from 'react';
import { runTechFinder, getAIHistory } from '../api';
import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import { MdCode, MdAutoAwesome, MdHistory, MdClear } from 'react-icons/md';

const TechFinderPage = () => {
  const { activeCompany } = useCompany();
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [history, setHistory] = useState([]);
  const [refreshCount, setRefreshCount] = useState(0);

  const loadHistory = () => {
    getAIHistory('tech_finder')
      .then(({ data }) => {
        if (data?.success) setHistory(data.data || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await runTechFinder({ jdText, company: activeCompany });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((c) => c + 1);
        loadHistory();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze job description.');
    } finally {
      setLoading(false);
    }
  };

  const result = output?.result;

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdCode className="text-primary" /> AI Technology Finder
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Identify primary &amp; secondary technologies, mandatory skills, and recommended candidate profiles from a JD.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleAnalyze}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label fw-semibold mb-0" style={{ fontSize: '0.85rem' }}>
                  Job Description
                </label>
                {jdText && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-muted-crm p-0 text-decoration-none"
                    onClick={() => { setJdText(''); setOutput(null); setError(''); }}
                  >
                    <MdClear size={14} /> Clear
                  </button>
                )}
              </div>
              <textarea
                className="form-control mb-3"
                rows={12}
                placeholder="Paste the job description here (minimum 20 characters)..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                required
              />
              {error && <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>{error}</div>}
              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" /> Analyzing Technologies...
                  </>
                ) : (
                  <>
                    <MdAutoAwesome /> Find Technologies &amp; Profiles
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="crm-card h-100">
            {!result ? (
              <div className="d-flex flex-column align-items-center justify-content-center text-muted-crm py-5">
                <MdCode size={42} className="mb-2 opacity-50" />
                <p className="mb-0" style={{ fontSize: '0.88rem' }}>
                  Paste a job description and run analysis to see primary stack &amp; profile recommendations.
                </p>
              </div>
            ) : (
              <div>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-bold">Analysis Results</span>
                    <span className="badge bg-primary">{result.complexityLevel}</span>
                    {output.cached && <span className="badge bg-secondary">Cached</span>}
                  </div>
                  <small className="text-muted-crm">{output.modelUsed}</small>
                </div>

                <p style={{ fontSize: '0.85rem' }}>{result.summary}</p>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Primary Technologies</div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.primaryTechnologies?.map((t, i) => (
                        <span key={i} className="badge bg-primary-subtle text-primary">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Secondary Technologies</div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.secondaryTechnologies?.map((t, i) => (
                        <span key={i} className="badge bg-info-subtle text-info">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Mandatory Skills</div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.mandatorySkills?.map((s, i) => (
                        <span key={i} className="badge bg-danger-subtle text-danger">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Nice-to-Have Skills</div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.niceToHaveSkills?.map((s, i) => (
                        <span key={i} className="badge bg-secondary-subtle text-secondary">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>Recommended Candidate Profiles</div>
                <div className="d-flex flex-column gap-2">
                  {result.recommendedProfiles?.map((prof, idx) => (
                    <div key={idx} className="p-2 rounded border" style={{ fontSize: '0.8rem' }}>
                      <div className="d-flex justify-content-between fw-bold">
                        <span>{prof.roleTitle}</span>
                        <span className="text-primary">{prof.minExperienceYears}+ yrs</span>
                      </div>
                      <div className="text-muted-crm" style={{ fontSize: '0.75rem' }}>Stack: {prof.stackFocus}</div>
                      <div className="mt-1" style={{ fontSize: '0.76rem' }}>{prof.rationale}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="crm-card mt-3">
          <h6 className="fw-bold mb-2 d-flex align-items-center gap-2" style={{ fontSize: '0.88rem' }}>
            <MdHistory className="text-primary" /> Recent Analyses
          </h6>
          <div className="d-flex flex-wrap gap-2">
            {history.slice(0, 6).map((item) => (
              <button
                key={item._id}
                type="button"
                className="btn btn-sm btn-outline-secondary text-truncate"
                style={{ maxWidth: 260, fontSize: '0.75rem' }}
                onClick={() => setOutput({ result: item.result, cached: true, modelUsed: item.modelUsed })}
              >
                {item.inputSummary || 'Analysis'}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TechFinderPage;
