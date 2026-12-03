import { MdAutoAwesome, MdCheckCircle, MdInfo, MdWarning } from 'react-icons/md';

const SkillCoverage = ({ title, skills, coverage }) => (
  <section className="mb-3">
    <div className="d-flex justify-content-between align-items-center mb-2">
      <h6 className="fw-semibold mb-0">{title}</h6>
      <span className="small text-muted-crm">{coverage === null ? 'No listed criteria' : `${coverage}% evidenced`}</span>
    </div>
    {!skills?.length ? (
      <p className="small text-muted-crm mb-0">No skills were identified in this category.</p>
    ) : (
      <div className="d-flex flex-column gap-2">
        {skills.map((item) => {
          const status = item.evidenceStatus;
          const badge = status === 'matched'
            ? 'bg-success-subtle text-success'
            : status === 'weak'
              ? 'bg-warning-subtle text-warning'
              : 'bg-danger-subtle text-danger';
          return (
            <div key={item.skill} className="d-flex flex-wrap justify-content-between gap-2 border rounded p-2">
              <span className="fw-semibold small">{item.skill}</span>
              <span className={`badge ${badge}`}>{status === 'weak' ? 'Weak evidence' : status}</span>
              {item.evidence && <small className="w-100 text-muted-crm">&ldquo;{item.evidence}&rdquo;</small>}
            </div>
          );
        })}
      </div>
    )}
  </section>
);

const DetailList = ({ title, items, icon, emptyMessage }) => (
  <section className="mb-3">
    <h6 className="fw-semibold d-flex align-items-center gap-2 mb-2">{icon}{title}</h6>
    {items?.length ? (
      <ul className="small text-muted-crm ps-3 mb-0">
        {items.map((item, index) => <li key={`${title}-${index}`} className="mb-1">{item}</li>)}
      </ul>
    ) : <p className="small text-muted-crm mb-0">{emptyMessage}</p>}
  </section>
);

const ResumeStudioResult = ({ output, previousMatchScore, isRecalculated = false }) => {
  const result = output?.result;
  const scoreColor = (result?.matchScore ?? 0) >= 75
    ? 'success'
    : (result?.matchScore ?? 0) >= 50
      ? 'warning'
      : 'danger';

  if (!result) {
    return (
      <div className="crm-card h-100 d-flex flex-column align-items-center justify-content-center text-muted-crm py-5 px-3">
        <MdAutoAwesome size={42} className="mb-2 opacity-50" />
        <p className="mb-0 text-center small" style={{ maxWidth: 420 }}>
          Choose a CRM candidate or provide resume text, then compare it with a job description to see an evidence-based analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="crm-card h-100">
      <div className="d-flex justify-content-between align-items-start gap-3 mb-3 pb-3 border-bottom">
        <div>
          <div className="text-muted-crm small">ESTIMATED SKILL MATCH</div>
          <div className={`display-6 fw-bold text-${scoreColor}`}>{result.matchScore}%</div>
          {isRecalculated && typeof previousMatchScore === 'number' && (
            <small className="text-muted-crm">
              Original: {previousMatchScore}% · recalculated with recruiter-confirmed draft suggestions
            </small>
          )}
        </div>
        <div className="d-flex flex-column align-items-end gap-2">
          {output.cached && <span className="badge bg-secondary">Cached analysis</span>}
          <span className="badge bg-primary-subtle text-primary">Analysis only</span>
        </div>
      </div>

      <div className="alert alert-info py-2 px-3 small d-flex align-items-start gap-2">
        <MdInfo className="mt-1 flex-shrink-0" />
        <span>{result.methodology?.note} {result.methodology?.weights} {result.methodology?.evidenceValues}</span>
      </div>

      <SkillCoverage title="Mandatory skills" skills={result.mandatorySkillCoverage} coverage={result.mandatoryCoveragePercent} />
      <SkillCoverage title="Preferred skills" skills={result.preferredSkillCoverage} coverage={result.preferredCoveragePercent} />

      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <div className="border rounded p-3 h-100">
            <h6 className="fw-semibold">Relevant experience</h6>
            <p className="small text-muted-crm mb-0">{result.relevantExperience || 'No relevant experience summary returned.'}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="border rounded p-3 h-100">
            <h6 className="fw-semibold">Domain experience</h6>
            <p className="small text-muted-crm mb-0">{result.domainExperience || 'No domain experience summary returned.'}</p>
          </div>
        </div>
      </div>

      <section className="mb-3">
        <h6 className="fw-semibold">Client / project experience</h6>
        {result.clientExperience?.length ? result.clientExperience.map((project, index) => (
          <div key={`${project.clientOrProject}-${index}`} className="border rounded p-3 mb-2">
            <div className="fw-semibold small">{project.clientOrProject}</div>
            <div className="text-muted-crm small">{[project.roleTitle, project.dates].filter(Boolean).join(' · ')}</div>
            {project.relevance && <p className="small mb-2 mt-2">{project.relevance}</p>}
            {project.suggestion && <p className="small mb-2"><strong>Suggested emphasis:</strong> {project.suggestion}</p>}
            {project.evidenceQuotes.map((quote, quoteIndex) => (
              <blockquote key={quoteIndex} className="small text-muted-crm border-start ps-2 mb-1">&ldquo;{quote}&rdquo;</blockquote>
            ))}
          </div>
        )) : <p className="small text-muted-crm">No client or project details could be verified against resume text.</p>}
      </section>

      <DetailList title="Certification gaps" items={result.certificationGaps} icon={<MdWarning className="text-warning" />} emptyMessage="No certification gaps were identified." />
      <DetailList title="Hiring manager considerations" items={result.hiringManagerConcerns} icon={<MdInfo className="text-primary" />} emptyMessage="No evidence-based concerns were identified." />
      <DetailList title="Resume recommendations" items={result.recommendations} icon={<MdCheckCircle className="text-success" />} emptyMessage="No recommendations were returned." />

      <div className="small text-muted-crm border-top pt-3">
        Matched: {result.matchingSkills?.join(', ') || 'None'}<br />
        Weakly demonstrated: {result.weaklyDemonstratedSkills?.join(', ') || 'None'}<br />
        Missing: {result.missingSkills?.join(', ') || 'None'}
      </div>
    </div>
  );
};

export default ResumeStudioResult;
