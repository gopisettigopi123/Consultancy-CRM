import React, { useState, useEffect } from 'react';
import { getAICandidates, runResumeAnalyzer } from '../api';
import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import { MdFactCheck, MdAutoAwesome, MdCheckCircle, MdCancel, MdInfo } from 'react-icons/md';

const ResumeAnalyzerPage = () => {
  const { activeCompany } = useCompany();
  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    getAICandidates()
      .then(({ data }) => {
        if (data?.success) setCandidates(data.data || []);
      })
      .catch(() => {});
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await runResumeAnalyzer({
        candidateId: candidateId || undefined,
        resumeText: resumeText.trim() || undefined,
        jdText,
        company: activeCompany,
      });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((c) => c + 1);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const result = output?.result;
  const scoreColor =
    (result?.matchScore ?? 0) >= 75
      ? 'success'
      : (result?.matchScore ?? 0) >= 50
      ? 'warning'
      : 'danger';

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdFactCheck className="text-primary" /> AI Resume Analyzer
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Compare a candidate&apos;s stored resume (or pasted text) against a job description for evidence-based matching.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleAnalyze}>
              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                  Select Existing Candidate (Optional)
                </label>
                <select
                  className="form-select"
                  value={candidateId}
                  onChange={(e) => setCandidateId(e.target.value)}
                >
                  <option value="">-- Paste Resume Manually Below --</option>
                  {candidates.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.fullName} ({c.technology}, {c.experience} yrs) {c.resumeUrl ? '📄' : '— No file'}
                    </option>
                  ))}
                </select>
                <small className="text-muted-crm" style={{ fontSize: '0.72rem' }}>
                  If the candidate has an uploaded PDF/TXT resume, it will be read automatically on the server.
                </small>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                  Resume Text {candidateId ? '(Optional Override)' : '(Required)'}
                </label>
                <textarea
                  className="form-control"
                  rows={5}
                  placeholder="Paste candidate resume text here if not using an uploaded resume..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                  Target Job Description (Required)
                </label>
                <textarea
                  className="form-control"
                  rows={6}
                  placeholder="Paste the job description to compare against..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  required
                />
              </div>

              {error && <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>{error}</div>}

              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" /> Evaluating Match...
                  </>
                ) : (
                  <>
                    <MdAutoAwesome /> Analyze Resume Match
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
                <MdFactCheck size={42} className="mb-2 opacity-50" />
                <p className="mb-0 text-center" style={{ fontSize: '0.88rem', maxWidth: 380 }}>
                  Select a candidate or paste a resume along with a job description to generate an advisory match report.
                </p>
              </div>
            ) : (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <div>
                    <div className="text-muted-crm" style={{ fontSize: '0.72rem' }}>ADVISORY MATCH SCORE</div>
                    <div className="d-flex align-items-center gap-2">
                      <span className={`fs-3 fw-bold text-${scoreColor}`}>{result.matchScore}%</span>
                      <span className={`badge bg-${scoreColor}`}>{result.verdict}</span>
                      {output.cached && <span className="badge bg-secondary">Cached</span>}
                    </div>
                  </div>
                  <div style={{ width: 160 }}>
                    <div className="progress" style={{ height: 10 }}>
                      <div
                        className={`progress-bar bg-${scoreColor}`}
                        style={{ width: `${result.matchScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="alert alert-info py-2 px-3 mb-3 d-flex align-items-start gap-2" style={{ fontSize: '0.78rem' }}>
                  <MdInfo size={16} className="mt-1 flex-shrink-0" />
                  <span>
                    <strong>Advisory Only:</strong> {result.advisoryRecommendation}
                  </span>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1 text-success d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                      <MdCheckCircle /> Matched Skills
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.matchedSkills?.map((s, i) => (
                        <span key={i} className="badge bg-success-subtle text-success">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="fw-semibold mb-1 text-danger d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                      <MdCancel /> Missing Skills
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {result.missingSkills?.map((s, i) => (
                        <span key={i} className="badge bg-danger-subtle text-danger">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-3" style={{ fontSize: '0.82rem' }}>
                  <div className="fw-semibold mb-1">Experience Alignment</div>
                  <p className="mb-0 text-muted-crm">{result.experienceAlignment}</p>
                </div>

                {result.evidenceQuotes?.length > 0 && (
                  <div className="mb-3">
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Resume Evidence Quotes</div>
                    <ul className="mb-0 ps-3 text-muted-crm" style={{ fontSize: '0.78rem' }}>
                      {result.evidenceQuotes.map((q, i) => (
                        <li key={i}>&ldquo;{q}&rdquo;</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.gaps?.length > 0 && (
                  <div>
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Identified Gaps</div>
                    <ul className="mb-0 ps-3 text-muted-crm" style={{ fontSize: '0.78rem' }}>
                      {result.gaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzerPage;
