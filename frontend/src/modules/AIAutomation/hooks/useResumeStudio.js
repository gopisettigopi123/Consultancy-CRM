import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createResumeStudioDocument,
  getAICandidates,
  getResumeStudioTemplates,
} from '../api';
import { toAIError } from '../components/AIRequestError';

const normalizeBlobError = async (requestError) => {
  const responseData = requestError?.response?.data;
  if (typeof Blob === 'undefined' || !(responseData instanceof Blob)) return requestError;

  try {
    const data = JSON.parse(await responseData.text());
    return {
      ...requestError,
      response: { ...requestError.response, data },
    };
  } catch {
    return requestError;
  }
};

const useResumeStudio = (activeCompany) => {
  const [candidates, setCandidates] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [candidateId, setCandidateIdState] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [manualPrompt, setManualPrompt] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [templateId, setTemplateId] = useState('');
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [templateError, setTemplateError] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);
  const templateRequestId = useRef(0);

  const refreshTemplates = useCallback(async () => {
    const requestId = ++templateRequestId.current;
    try {
      const { data } = await getResumeStudioTemplates(activeCompany);
      if (requestId !== templateRequestId.current) return;
      setTemplates(data?.data || []);
      setTemplateError('');
    } catch {
      if (requestId === templateRequestId.current) {
        setTemplateError('Saved templates are unavailable; the built-in template can still be used.');
      }
    }
  }, [activeCompany]);

  useEffect(() => {
    let active = true;
    setLoadingOptions(true);
    setCandidates([]);
    setTemplates([]);
    setCandidateIdState('');
    setYearsExperience('');
    setManualPrompt('');
    setResumeText('');
    setJdText('');
    setResumeFile(null);
    setTemplateId('');
    setError('');
    setSuccess('');

    getAICandidates(activeCompany)
      .then((candidateResponse) => {
        if (active && candidateResponse.data?.success) {
          setCandidates(candidateResponse.data.data || []);
        }
      })
      .catch((requestError) => {
        if (active) setError(toAIError(requestError, 'Could not load CRM candidates.'));
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });
    refreshTemplates();

    return () => {
      active = false;
      templateRequestId.current += 1;
    };
  }, [activeCompany, refreshTemplates]);

  const clearStatus = useCallback(() => {
    setError('');
    setSuccess('');
  }, []);

  const setCandidateId = useCallback((value) => {
    setCandidateIdState(value);
    const candidate = candidates.find((item) => item._id === value);
    setYearsExperience(candidate?.experience ?? '');
    clearStatus();
  }, [candidates, clearStatus]);

  const updateResumeText = useCallback((value) => {
    setResumeText(value);
    clearStatus();
  }, [clearStatus]);

  const updateResumeFile = useCallback((value) => {
    setResumeFile(value);
    clearStatus();
  }, [clearStatus]);

  const updateJdText = useCallback((value) => {
    setJdText(value);
    clearStatus();
  }, [clearStatus]);

  const updateYearsExperience = useCallback((value) => {
    setYearsExperience(value);
    clearStatus();
  }, [clearStatus]);

  const updateManualPrompt = useCallback((value) => {
    setManualPrompt(value);
    clearStatus();
  }, [clearStatus]);

  const handleCreateResume = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('jdText', jdText);
      formData.append('resumeText', resumeText);
      formData.append('yearsExperience', yearsExperience);
      formData.append('manualPrompt', manualPrompt);
      if (candidateId) formData.append('candidateId', candidateId);
      if (templateId) formData.append('templateId', templateId);
      if (resumeFile) formData.append('resume', resumeFile);

      const { data } = await createResumeStudioDocument(formData, activeCompany);
      const url = URL.createObjectURL(data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'tailored-resume.docx';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSuccess('Your tailored Word resume has been downloaded.');
    } catch (requestError) {
      const normalizedError = await normalizeBlobError(requestError);
      setError(toAIError(normalizedError, 'Could not create the tailored resume. Please try again.'));
    } finally {
      requestInFlight.current = false;
      setLoading(false);
      setRefreshCount((count) => count + 1);
    }
  };

  return {
    candidates,
    templates,
    candidateId,
    setCandidateId,
    yearsExperience,
    setYearsExperience: updateYearsExperience,
    manualPrompt,
    setManualPrompt: updateManualPrompt,
    resumeText,
    setResumeText: updateResumeText,
    jdText,
    setJdText: updateJdText,
    resumeFile,
    setResumeFile: updateResumeFile,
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
  };
};

export default useResumeStudio;
