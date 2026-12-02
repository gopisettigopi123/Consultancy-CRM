import { MdHistory } from 'react-icons/md';

const TechFinderHistory = ({ history, onSelect }) => {
  if (!history.length) return null;

  return (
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
            onClick={() => onSelect({ result: item.result, cached: true, modelUsed: item.modelUsed })}
          >
            {item.inputSummary || 'Analysis'}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TechFinderHistory;
