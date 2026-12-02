import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAICandidates,
  getResumeStudioRequirements,
  runResumeStudioAnalysis,
} from '../api';
import { toAIError } from '../components/AIRequestError';

const requirementDescription = (requirement) => [
  requirement.jobTitle && `Job title: ${requirement.jobTitle}`,
  requirement.clientName && `Client: ${requirement.clientName}`,
  requirement.experienceRequired && `Experience: ${requirement.experienceRequired}`,
  requirement.location && `Location: ${requirement.location}`,
  requirement.mandatorySkills?.length && `Mandatory skills: ${requirement.mandatorySkills.join(', ')}`,
  requirement.preferredSkills?.length && `Preferred skills: ${requirement.preferredSkills.join(', ')}`,
  requirement.description,
].filter(Boolean).join('\n');

const useResumeStudio = (activeCompany) => {
  const [candidates, setCandidates] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [candidateId, setCandidateId] = useState('');
  const [requirementId, setRequirementId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);

  useEffect(() => {
    let active = true;
    setLoadingOptions(true);
    setError('');
    setCandidates([]);
    setRequirements([]);
    setCandidateId('');
    setRequirementId('');
    setResumeText('');
    setJdText('');
    setResumeFile(null);
    setOutput(null);
    Promise.all([getAICandidates(activeCompany), getResumeStudioRequirements(activeCompany)])
      .then(([candidateResponse, requirementResponse]) => {
        if (!active) return;
        if (candidateResponse.data?.success) setCandidates(candidateResponse.data.data || []);
        if (requirementResponse.data?.success) setRequirements(requirementResponse.data.data || []);
      })
      .catch((requestError) => {
        if (active) {
          setError({
            ...toAIError(requestError, 'Could not load CRM candidates and job requirements.'),
            retryable: false,
          });
        }
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });

    return () => {
      active = false;
    };
  }, [activeCompany]);

  const handleRequirementChange = useCallback((id) => {
    setRequirementId(id);
    const requirement = requirements.find((item) => item._id === id);
    setJdText(requirement ? requirementDescription(requirement) : '');
    setOutput(null);
  }, [requirements]);

  const handleAnalyze = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('jdText', jdText);
      formData.append('resumeText', resumeText);
      if (candidateId) formData.append('candidateId', candidateId);
      if (requirementId) formData.append('requirementId', requirementId);
      if (resumeFile) formData.append('resume', resumeFile);

      const { data } = await runResumeStudioAnalysis(formData, activeCompany);
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((count) => count + 1);
      } else {
        setError({ code: 'AI_REQUEST_FAILED', message: 'The resume analysis did not complete successfully.', retryable: true });
      }
    } catch (requestError) {
      setError(toAIError(requestError, 'Failed to analyze the resume.'));
      setRefreshCount((count) => count + 1);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  };

  return {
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
  };
};

export default useResumeStudio;
