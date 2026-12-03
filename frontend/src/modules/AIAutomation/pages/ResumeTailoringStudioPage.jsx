import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import AIRequestError from '../components/AIRequestError';
import ResumeStudioResult from '../components/ResumeStudioResult';
import ResumeStudioSuggestions from '../components/ResumeStudioSuggestions';
import ResumePromptTemplateManager from '../components/ResumePromptTemplateManager';
import useResumeStudio from '../hooks/useResumeStudio';
import { useAuth } from '../../../context/AuthContext';
import { useNotifications } from '../../../context/NotificationContext';
import { hasAccess } from '../../../utils/accessControl';
import { MdAutoAwesome, MdFactCheck } from 'react-icons/md';

const MAX_RESUME_FILE_SIZE = 8 * 1024 * 1024;
const MAX_TEXT_CHARACTERS = 25000;

const ResumeTailoringStudioPage = () => {
  const { activeCompany } = useCompany();
  const { user } = useAuth();
  const { notify } = useNotifications();
  const {
    candidates,
    requirements,
    templates,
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
    templateId,
    setTemplateId,
    templatesLoading,
    templateError,
    refreshTemplates,
    loadingOptions,
    loading,
    suggestionsLoading,
    recalculating,
    error,
    setError,
    suggestionError,
    suggestionErrorAction,
    output,
    baselineMatchScore,
    isRecalculated,
    suggestions,
    suggestionsGenerated,
    refreshCount,
    handleAnalyze,
    handleGenerateSuggestions,
    handleRecalculateMatch,
    updateSuggestion,
  } = useResumeStudio(activeCompany);
  const canManageTemplates = hasAccess(user, { permission: 'manage_automations' });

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
            Analyze resume evidence and review recruiter-approved suggestions without changing the original resume.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      {canManageTemplates && (
        <details className="crm-card mb-3 p-3">
          <summary className="fw-semibold">Manage prompt templates</summary>
          <ResumePromptTemplateManager
            activeCompany={activeCompany}
            onTemplatesChanged={refreshTemplates}
          />
        </details>
      )}

      <div className="alert alert-info py-2 px-3 small">
        <p className="mb-1">
          Compare a candidate&apos;s resume with a job description to identify skill gaps and improvement opportunities. Your original resume will remain unchanged.
        </p>
        <details>
          <summary className="fw-semibold">Privacy and data handling</summary>
          <p className="mt-2 mb-0">
            Resume and job-description text, plus any recruiter-confirmed draft suggestions used for match recalculation, are sent to the configured external AI provider. The CRM attempts to redact selected direct identifiers, but redaction is incomplete and does not guarantee anonymization. Uploaded files are processed temporarily by the server and are not saved as new resume versions or written to candidate records. The AI provider may process or retain submitted content under its own terms; confirm your organization permits this processing before submitting.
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

              <div className="mb-3">
                <label htmlFor="studio-prompt-template" className="form-label fw-semibold small">Suggestion template (optional)</label>
                <select
                  id="studio-prompt-template"
                  className="form-select"
                  value={templateId}
                  onChange={(event) => setTemplateId(event.target.value)}
                  disabled={templatesLoading}
                >
                  <option value="">{templatesLoading ? 'Loading templates…' : 'Built-in default preferences'}</option>
                  {templates.map((template) => (
                    <option key={template._id} value={template._id}>{template.name}</option>
                  ))}
                </select>
                {templateError && <small className="text-muted-crm">{templateError}</small>}
              </div>

              <AIRequestError error={error} onRetry={() => handleAnalyze()} loading={loading} />

              <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={loading || suggestionsLoading || recalculating || !canAnalyze}>
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" /> Analyzing evidence…</>
                ) : (
                  <><MdAutoAwesome /> Analyze resume match</>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-primary w-100 mt-2 d-flex align-items-center justify-content-center gap-2"
                onClick={handleGenerateSuggestions}
                disabled={loading || suggestionsLoading || recalculating || !canAnalyze || !output}
              >
                {suggestionsLoading ? (
                  <><span className="spinner-border spinner-border-sm" /> Drafting suggestions…</>
                ) : (
                  <><MdAutoAwesome /> Generate reviewable suggestions</>
                )}
              </button>
              {!output && <small className="text-muted-crm d-block mt-1">Run the analysis first to review verified client/project context before requesting suggestions.</small>}
              <AIRequestError
                error={suggestionError}
                onRetry={suggestionErrorAction === 'recalculate' ? handleRecalculateMatch : handleGenerateSuggestions}
                loading={suggestionsLoading || recalculating}
              />
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <ResumeStudioResult output={output} previousMatchScore={baselineMatchScore} isRecalculated={isRecalculated} />
          {suggestions.length > 0 && (
            <ResumeStudioSuggestions
              suggestions={suggestions}
              clientOptions={[
                ...new Set([
                  ...(output?.result?.clientExperience || []).map((item) => item.clientOrProject).filter(Boolean),
                  ...suggestions.map((item) => item.targetClient).filter(Boolean),
                ]),
              ]}
              onUpdate={updateSuggestion}
              onCopy={async (text) => {
                try {
                  await navigator.clipboard.writeText(text);
                  notify('Suggestion copied.');
                } catch {
                  notify('Could not access the clipboard. Select and copy the text manually.', 'error');
                }
              }}
              onRecalculate={handleRecalculateMatch}
              recalculating={recalculating}
            />
          )}
          {suggestionsGenerated && suggestions.length === 0 && (
            <div className="alert alert-info mt-3 mb-0" role="status">
              No suggestions were returned for the selected sections. Try another template or review the source content.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeTailoringStudioPage;
