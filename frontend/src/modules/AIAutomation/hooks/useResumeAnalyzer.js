import { useEffect, useRef, useState } from 'react';
import { getAICandidates, runResumeAnalyzer } from '../api';
import { toAIError } from '../components/AIRequestError';

const useResumeAnalyzer = (activeCompany) => {
  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);

  useEffect(() => {
    getAICandidates()
      .then(({ data }) => {
        if (data?.success) setCandidates(data.data || []);
      })
      .catch(() => {});
  }, []);

  const handleAnalyze = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setLoading(true);
    try {
      const { data } = await runResumeAnalyzer({
        candidateId: candidateId || undefined,
        resumeText: resumeText.trim() || undefined,
        jdText,
        company: activeCompany,
      });
      if (data?.success) {
        setOutput(data.data);
        setRefreshCount((count) => count + 1);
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
    candidateId,
    setCandidateId,
    resumeText,
    setResumeText,
    jdText,
    setJdText,
    loading,
    error,
    output,
    refreshCount,
    handleAnalyze,
  };
};

export default useResumeAnalyzer;
