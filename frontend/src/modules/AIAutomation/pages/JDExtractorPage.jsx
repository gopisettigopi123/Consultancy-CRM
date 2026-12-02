import { useCompany } from '../../../context/CompanyContext';
import AIStatusBanner from '../components/AIStatusBanner';
import JDExtractorResult from '../components/JDExtractorResult';
import AIRequestError from '../components/AIRequestError';
import useJDExtractor from '../hooks/useJDExtractor';
import { MdDescription, MdAutoAwesome, MdClear } from 'react-icons/md';

const JDExtractorPage = () => {
  const { activeCompany } = useCompany();
  const {
    jdText,
    setJdText,
    loading,
    error,
    output,
    copied,
    refreshCount,
    handleExtract,
    handleCopyJson,
    clearInput,
  } = useJDExtractor(activeCompany);

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdDescription className="text-primary" /> AI JD Extractor
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Extract structured role details, rate, location, work authorization, and skills from unstructured JDs.
          </p>
        </div>
      </div>

      <AIStatusBanner refreshTrigger={refreshCount} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="crm-card h-100">
            <form onSubmit={handleExtract}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label className="form-label fw-semibold mb-0" style={{ fontSize: '0.85rem' }}>Unstructured Job Description</label>
                {jdText && (
                  <button type="button" className="btn btn-sm btn-link text-muted-crm p-0 text-decoration-none" onClick={clearInput}>
                    <MdClear size={14} /> Clear
                  </button>
                )}
              </div>
              <textarea
                className="form-control mb-3"
                rows={12}
                placeholder="Paste raw email or vendor job requirement text here..."
                value={jdText}
                onChange={(event) => setJdText(event.target.value)}
                required
              />
              <AIRequestError error={error} onRetry={() => handleExtract()} loading={loading} />
              <button
                type="submit"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={loading || jdText.trim().length < 20}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" /> Extracting Fields...</>
                ) : (
                  <><MdAutoAwesome /> Extract Structured Details</>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <JDExtractorResult output={output} copied={copied} onCopy={handleCopyJson} />
        </div>
      </div>
    </div>
  );
};

export default JDExtractorPage;
