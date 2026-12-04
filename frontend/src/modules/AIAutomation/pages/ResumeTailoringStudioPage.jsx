import { useCompany } from '../../../context/CompanyContext';
import { useAuth } from '../../../context/AuthContext';
import { hasAccess } from '../../../utils/accessControl';
import AIStatusBanner from '../components/AIStatusBanner';
import ResumePromptTemplateManager from '../components/ResumePromptTemplateManager';
import useResumeStudio from '../hooks/useResumeStudio';
import { MdAutoAwesome } from 'react-icons/md';

const MAX_RESUME_FILE_SIZE = 8 * 1024 * 1024;
const MAX_TEXT_CHARACTERS = 25000;

const ResumeTailoringStudioPage = () => {
  const { activeCompany } = useCompany();
  const { user } = useAuth();
  const {
    candidates,
    templates,
    candidateId,
    setCandidateId,
    yearsExperience,
    setYearsExperience,
    manualPrompt,
    setManualPrompt,
    resumeText,
    setResumeText,
    jdText,
    setJdText,
    resumeFile,
    setResumeFile,
    templateId,
    setTemplateId,
    loadingOptions,
    loading,
    error,
    setError,
    templateError,
    refreshTemplates,
    success,
    refreshCount,
    handleCreateResume,
  } = useResumeStudio(activeCompany);
  const canManageTemplates = hasAccess(user, { permission: 'manage_automations' });

  const selectedCandidate = candidates.find((candidate) => candidate._id === candidateId);
  const hasResume = Boolean(resumeFile || resumeText.trim().length >= 30 || selectedCandidate?.resumeUrl);
  const experienceIsValid = yearsExperience !== ''
    && Number.isFinite(Number(yearsExperience))
    && Number(yearsExperience) >= 0
    && Number(yearsExperience) <= 60;
  const canCreate = hasResume && jdText.trim().length >= 20 && experienceIsValid;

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
          <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <MdAutoAwesome className="text-primary" /> AI Resume Tailoring
          </h5>
          <p className="mb-0 text-muted-crm small">
            Provide one resume and one job description. Generate and download a tailored Word resume.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row">
        <div className="col-12 col-xl-10 mx-auto">
          <div className="crm-card">
            <form onSubmit={handleCreateResume}>
              <div className="row g-3">
                <div className="col-12 col-md-7">
                  <label htmlFor="studio-candidate" className="form-label fw-semibold small">CRM candidate (optional)</label>
                  <select
                    id="studio-candidate"
                    className="form-select"
                    value={candidateId}
                    onChange={(event) => setCandidateId(event.target.value)}
                    disabled={loadingOptions}
                  >
                    <option value="">{loadingOptions ? 'Loading candidates…' : 'Use an uploaded or pasted resume'}</option>
                    {candidates.map((candidate) => (
                      <option key={candidate._id} value={candidate._id}>
                        {candidate.fullName} ({candidate.technology || 'Technology not set'}, {candidate.experience || 0} yrs)
                        {candidate.resumeUrl ? ' · Resume on file' : ' · No resume file'}
                      </option>
                    ))}
                  </select>
                  {selectedCandidate?.resumeUrl && !resumeFile && !resumeText.trim() && (
                    <small className="text-muted-crm">The stored resume will be used unless you upload or paste another one.</small>
                  )}
                </div>

                <div className="col-12 col-md-5">
                  <label htmlFor="studio-years-experience" className="form-label fw-semibold small">Verified experience (years)</label>
                  <input
                    id="studio-years-experience"
                    className="form-control"
                    type="number"
                    min="0"
                    max="60"
                    step="0.5"
                    value={yearsExperience}
                    onChange={(event) => setYearsExperience(event.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <label htmlFor="studio-resume-file" className="form-label fw-semibold small">Resume file (PDF or DOCX, up to 8 MB)</label>
                  <input
                    id="studio-resume-file"
                    className="form-control"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                  />
                  {resumeFile && (
                    <div className="d-flex justify-content-between align-items-center mt-1 small text-muted-crm">
                      <span>{resumeFile.name}</span>
                      <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setResumeFile(null)}>Remove</button>
                    </div>
                  )}
                  <label htmlFor="studio-resume-text" className="form-label fw-semibold small mt-2">Or paste resume text</label>
                  <textarea
                    id="studio-resume-text"
                    className="form-control"
                    rows={5}
                    maxLength={MAX_TEXT_CHARACTERS}
                    placeholder="Paste the candidate's resume here. An uploaded file takes priority."
                    value={resumeText}
                    onChange={(event) => setResumeText(event.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label htmlFor="studio-jd-text" className="form-label fw-semibold small">Job description</label>
                  <textarea
                    id="studio-jd-text"
                    className="form-control"
                    rows={6}
                    maxLength={MAX_TEXT_CHARACTERS}
                    placeholder="Paste the job description to tailor this resume to."
                    value={jdText}
                    onChange={(event) => setJdText(event.target.value)}
                    required
                  />
                </div>

                <div className="col-12 col-md-7">
                  <label htmlFor="studio-prompt-template" className="form-label fw-semibold small">Resume template</label>
                  <select
                    id="studio-prompt-template"
                    className="form-select"
                    value={templateId}
                    onChange={(event) => setTemplateId(event.target.value)}
                    disabled={loadingOptions}
                  >
                    <option value="">Built-in default template</option>
                    {templates.map((template) => (
                      <option key={template._id} value={template._id}>{template.name}</option>
                    ))}
                  </select>
                  {templateError && <small className="text-muted-crm">{templateError}</small>}
                </div>

                <div className="col-12">
                  <label htmlFor="studio-manual-prompt" className="form-label fw-semibold small">Additional manual prompt (optional)</label>
                  <textarea
                    id="studio-manual-prompt"
                    className="form-control"
                    rows={3}
                    maxLength={4000}
                    placeholder="Add guidance such as: keep the summary concise, group each project clearly, and emphasize relevant backend work."
                    value={manualPrompt}
                    onChange={(event) => setManualPrompt(event.target.value)}
                  />
                  <small className="text-muted-crm">
                    Writing guidance only; it cannot add unsupported skills, responsibilities, or experience.
                    {' '}{manualPrompt.length}/4,000 characters.
                  </small>
                </div>

                <div className="col-12">
                  <details className="small text-muted-crm">
                    <summary className="fw-semibold">Privacy and accuracy</summary>
                    <p className="mt-2 mb-0">
                      Resume and job-description text are sent to the configured AI provider after selected direct identifiers are redacted. Redaction is incomplete. Uploaded files are processed temporarily and are not saved as new candidate versions. Generated changes use source-supported details and the verified experience you provide.
                    </p>
                  </details>
                </div>

                {(error || success) && (
                  <div className="col-12">
                    {error && (
                      <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">
                        {typeof error === 'string' ? error : error.message}
                      </div>
                    )}
                    {success && <div className="alert alert-success py-2 px-3 small mb-0" role="status">{success}</div>}
                  </div>
                )}

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                    disabled={loading || loadingOptions || !canCreate}
                  >
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm" /> Creating Word resume…</>
                    ) : (
                      <><MdAutoAwesome /> Create &amp; download tailored resume (.docx)</>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
          {canManageTemplates && (
            <details className="crm-card mt-3 p-3">
              <summary className="fw-semibold small">Manage prompt templates</summary>
              <ResumePromptTemplateManager
                activeCompany={activeCompany}
                onTemplatesChanged={refreshTemplates}
              />
            </details>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeTailoringStudioPage;
