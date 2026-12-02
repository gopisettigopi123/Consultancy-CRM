import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import ResumeAnalyzerResult from '../components/ResumeAnalyzerResult';
import AIRequestError from '../components/AIRequestError';
import useResumeAnalyzer from '../hooks/useResumeAnalyzer';
import { MdFactCheck, MdAutoAwesome } from 'react-icons/md';

const ResumeAnalyzerPage = () => {
  const { activeCompany } = useCompany();
  const {
    candidates,
    candidateId,
    setCandidateId,
    resumeText,
    setResumeText,
    jdText,
    setJdText,
    loading,
    error,
    output,
    refreshCount,
    handleAnalyze,
  } = useResumeAnalyzer(activeCompany);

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
                <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>Select Existing Candidate (Optional)</label>
                <select className="form-select" value={candidateId} onChange={(event) => setCandidateId(event.target.value)}>
                  <option value="">-- Paste Resume Manually Below --</option>
                  {candidates.map((candidate) => (
                    <option key={candidate._id} value={candidate._id}>
                      {candidate.fullName} ({candidate.technology}, {candidate.experience} yrs) {candidate.resumeUrl ? '📄' : '— No file'}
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
                  onChange={(event) => setResumeText(event.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>Target Job Description (Required)</label>
                <textarea
                  className="form-control"
                  rows={6}
                  placeholder="Paste the job description to compare against..."
                  value={jdText}
                  onChange={(event) => setJdText(event.target.value)}
                  required
                />
              </div>

              <AIRequestError error={error} onRetry={() => handleAnalyze()} loading={loading} />

              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" /> Evaluating Match...</>
                ) : (
                  <><MdAutoAwesome /> Analyze Resume Match</>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <ResumeAnalyzerResult output={output} />
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzerPage;
