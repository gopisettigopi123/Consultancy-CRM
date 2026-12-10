import { useEffect, useState } from 'react';
import { matchJDCandidates } from '../api';
import { getRequirements } from '../../JobRequirements/api';
import { useCompany } from '../../../context/CompanyContext';

const useJDCandidateMatch = () => {
  const { activeCompany } = useCompany();
  const [requirements, setRequirements] = useState([]);
  const [requirementId, setRequirementId] = useState('');
  const [mandatorySkills, setMandatorySkills] = useState('');
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resultData, setResultData] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  useEffect(() => {
    getRequirements()
      .then(({ data }) => {
        if (data?.success) setRequirements(data.data || []);
      })
      .catch(() => {});
  }, [activeCompany]);

  const handleMatch = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await matchJDCandidates({
        requirementId: requirementId || undefined,
        mandatorySkills: mandatorySkills || undefined,
        jdText: jdText || undefined,
      });
      if (data?.success) setResultData(data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to match candidates.');
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
};

export default useJDCandidateMatch;
