import { MdFactCheck, MdCheckCircle, MdCancel, MdInfo } from 'react-icons/md';

const ResumeAnalyzerResult = ({ output }) => {
  const result = output?.result;
  const scoreColor = (result?.matchScore ?? 0) >= 75
    ? 'success'
    : (result?.matchScore ?? 0) >= 50
      ? 'warning'
      : 'danger';

  return (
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
                <div className={`progress-bar bg-${scoreColor}`} style={{ width: `${result.matchScore}%` }} />
              </div>
            </div>
          </div>

          <div className="alert alert-info py-2 px-3 mb-3 d-flex align-items-start gap-2" style={{ fontSize: '0.78rem' }}>
            <MdInfo size={16} className="mt-1 flex-shrink-0" />
            <span><strong>Advisory Only:</strong> {result.advisoryRecommendation}</span>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="fw-semibold mb-1 text-success d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                <MdCheckCircle /> Matched Skills
              </div>
              <div className="d-flex flex-wrap gap-1">
                {result.matchedSkills?.map((skill, index) => <span key={index} className="badge bg-success-subtle text-success">{skill}</span>)}
              </div>
            </div>
            <div className="col-md-6">
              <div className="fw-semibold mb-1 text-danger d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                <MdCancel /> Missing Skills
              </div>
              <div className="d-flex flex-wrap gap-1">
                {result.missingSkills?.map((skill, index) => <span key={index} className="badge bg-danger-subtle text-danger">{skill}</span>)}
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
                {result.evidenceQuotes.map((quote, index) => <li key={index}>&ldquo;{quote}&rdquo;</li>)}
              </ul>
            </div>
          )}

          {result.gaps?.length > 0 && (
            <div>
              <div className="fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>Identified Gaps</div>
              <ul className="mb-0 ps-3 text-muted-crm" style={{ fontSize: '0.78rem' }}>
                {result.gaps.map((gap, index) => <li key={index}>{gap}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzerResult;
