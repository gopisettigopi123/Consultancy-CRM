import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import AIRequestError from '../components/AIRequestError';
import ResumeStudioResult from '../components/ResumeStudioResult';
import useResumeStudio from '../hooks/useResumeStudio';
import { MdAutoAwesome, MdFactCheck } from 'react-icons/md';

const MAX_RESUME_FILE_SIZE = 8 * 1024 * 1024;
const MAX_TEXT_CHARACTERS = 25000;

const ResumeTailoringStudioPage = () => {
  const { activeCompany } = useCompany();
  const {
    candidates,
    requirements,
    candidateId,
    setCandidateId,
    requirementId,
    handleRequirementChange,
    resumeText,
    setResumeText,
    jdText,
    setJdText,
    resumeFile,
    setResumeFile,
    loadingOptions,
    loading,
    error,
    setError,
    output,
    refreshCount,
    handleAnalyze,
  } = useResumeStudio(activeCompany);

  const selectedCandidate = candidates.find((candidate) => candidate._id === candidateId);
  const canAnalyze = jdText.trim().length >= 20
    && (resumeFile || resumeText.trim().length >= 30 || selectedCandidate?.resumeUrl);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_RESUME_FILE_SIZE) {
      setResumeFile(null);
      setError('Resume file must be 8 MB or smaller.');
      event.target.value = '';
      return;
    }
    if (file && !/\.(pdf|docx)$/i.test(file.name)) {
      setResumeFile(null);
      setError('Choose a PDF or DOCX resume.');
      event.target.value = '';
      return;
    }
    setError('');
    setResumeFile(file);
  };

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdFactCheck className="text-primary" /> AI Resume Tailoring Studio
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Compare resume evidence with a job requirement and review an explainable skill-gap analysis.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="alert alert-info py-2 px-3 small">
        <p className="mb-1">
          Compare a candidate&apos;s resume with a job description to identify skill gaps and improvement opportunities. Your original resume will remain unchanged.
        </p>
        <details>
          <summary className="fw-semibold">Privacy and data handling</summary>
          <p className="mt-2 mb-0">
            Resume and job-description text is sent to the configured external AI provider for analysis. The CRM attempts to redact selected direct identifiers, but redaction is incomplete and does not guarantee anonymization. Uploaded files are processed temporarily by the server and are not saved as new resume versions or written to candidate records. The AI provider may process or retain submitted content under its own terms; confirm your organization permits this processing before submitting.
          </p>
        </details>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleAnalyze}>
              <div className="mb-3">
                <label htmlFor="studio-candidate" className="form-label fw-semibold small">CRM candidate (optional)</label>
                <select
                  id="studio-candidate"
                  className="form-select"
                  value={candidateId}
                  onChange={(event) => setCandidateId(event.target.value)}
                  disabled={loadingOptions}
                >
                  <option value="">{loadingOptions ? 'Loading candidates…' : 'Use pasted or uploaded resume'}</option>
                  {candidates.map((candidate) => (
                    <option key={candidate._id} value={candidate._id}>
                      {candidate.fullName} ({candidate.technology || 'Technology not set'}, {candidate.experience || 0} yrs)
                      {candidate.resumeUrl ? ' · Resume on file' : ' · No resume file'}
                    </option>
                  ))}
                </select>
                {selectedCandidate?.resumeUrl && !resumeFile && !resumeText.trim() && (
                  <small className="text-muted-crm">The stored candidate resume will be used unless you provide another source below.</small>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="studio-requirement" className="form-label fw-semibold small">Saved job requirement (optional)</label>
                <select
                  id="studio-requirement"
                  className="form-select"
                  value={requirementId}
                  onChange={(event) => handleRequirementChange(event.target.value)}
                  disabled={loadingOptions}
                >
                  <option value="">{loadingOptions ? 'Loading job requirements…' : 'Paste a custom job description below'}</option>
                  {requirements.map((requirement) => (
                    <option key={requirement._id} value={requirement._id}>
                      {requirement.jobTitle} — {requirement.clientName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="studio-resume-file" className="form-label fw-semibold small">Upload resume (PDF or DOCX, up to 8 MB)</label>
                <input id="studio-resume-file" className="form-control" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFileChange} />
                {resumeFile && (
                  <div className="d-flex justify-content-between align-items-center mt-1 small text-muted-crm">
                    <span>{resumeFile.name}</span>
                    <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setResumeFile(null)}>Remove</button>
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="studio-resume-text" className="form-label fw-semibold small">Or paste resume text</label>
                <textarea
                  id="studio-resume-text"
                  className="form-control"
                  rows={6}
                  maxLength={MAX_TEXT_CHARACTERS}
                  placeholder="Paste resume content here. This overrides the selected candidate's stored resume unless a file is uploaded."
                  value={resumeText}
                  onChange={(event) => setResumeText(event.target.value)}
                />
                <small className="text-muted-crm">{resumeText.length.toLocaleString()} / {MAX_TEXT_CHARACTERS.toLocaleString()} characters</small>
              </div>

              <div className="mb-3">
                <label htmlFor="studio-jd-text" className="form-label fw-semibold small">Job description</label>
                <textarea
                  id="studio-jd-text"
                  className="form-control"
                  rows={7}
                  maxLength={MAX_TEXT_CHARACTERS}
                  placeholder="A saved requirement will prefill this field; you can review or edit it. Otherwise paste a job description."
                  value={jdText}
                  onChange={(event) => setJdText(event.target.value)}
                  required
                />
                <small className="text-muted-crm">{jdText.length.toLocaleString()} / {MAX_TEXT_CHARACTERS.toLocaleString()} characters</small>
              </div>

              <AIRequestError error={error} onRetry={() => handleAnalyze()} loading={loading} />

              <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={loading || !canAnalyze}>
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" /> Analyzing evidence…</>
                ) : (
                  <><MdAutoAwesome /> Analyze resume match</>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <ResumeStudioResult output={output} />
        </div>
      </div>
    </div>
  );
};

export default ResumeTailoringStudioPage;
