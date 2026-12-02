import CandidateProfileDrawer from '../../../components/ui/CandidateProfileDrawer';
import AIStatusBanner from '../components/AIStatusBanner';
import JDCandidateMatchForm from '../components/JDCandidateMatchForm';
import JDCandidateMatchResults from '../components/JDCandidateMatchResults';
import useJDCandidateMatch from '../hooks/useJDCandidateMatch';
import { MdPersonSearch } from 'react-icons/md';

const JDCandidateMatchPage = () => {
  const {
    requirements,
    requirementId,
    setRequirementId,
    mandatorySkills,
    setMandatorySkills,
    jdText,
    setJdText,
    loading,
    error,
    resultData,
    selectedCandidateId,
    setSelectedCandidateId,
    handleMatch,
  } = useJDCandidateMatch();

  return (
    <div className="pb-4">
      <div className="page-header mb-3">
        <div>
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <MdPersonSearch className="text-primary" /> AI JD-to-Candidate Matching
          </h5>
          <p className="mb-0 text-muted-crm" style={{ fontSize: '0.8rem' }}>
            Rank existing CRM candidates against a stored Job Requirement or custom skills.
          </p>
        </div>
      </div>

      <AIStatusBanner />

      <JDCandidateMatchForm
        requirements={requirements}
        requirementId={requirementId}
        setRequirementId={setRequirementId}
        mandatorySkills={mandatorySkills}
        setMandatorySkills={setMandatorySkills}
        jdText={jdText}
        setJdText={setJdText}
        loading={loading}
        error={error}
        onSubmit={handleMatch}
      />

      <JDCandidateMatchResults resultData={resultData} onSelectCandidate={setSelectedCandidateId} />

      {selectedCandidateId && (
        <CandidateProfileDrawer
          candidateId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
        />
      )}
    </div>
  );
};

export default JDCandidateMatchPage;
