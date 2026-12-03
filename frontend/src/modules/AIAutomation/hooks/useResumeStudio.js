import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getResumeStudioTemplates,
  getAICandidates,
  getResumeStudioRequirements,
  recalculateResumeStudioMatch,
  runResumeStudioSuggestions,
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
  const [templates, setTemplates] = useState([]);
  const [candidateId, setCandidateIdState] = useState('');
  const [requirementId, setRequirementId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [templateId, setTemplateId] = useState('');
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [templateError, setTemplateError] = useState('');
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [error, setError] = useState('');
  const [suggestionError, setSuggestionError] = useState('');
  const [suggestionErrorAction, setSuggestionErrorAction] = useState('generate');
  const [output, setOutput] = useState(null);
  const [baselineMatchScore, setBaselineMatchScore] = useState(null);
  const [isRecalculated, setIsRecalculated] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsGenerated, setSuggestionsGenerated] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestInFlight = useRef(false);
  const templateRequestId = useRef(0);

  const clearResults = useCallback(() => {
    setOutput(null);
    setBaselineMatchScore(null);
    setIsRecalculated(false);
    setSuggestions([]);
    setSuggestionsGenerated(false);
    setSuggestionError('');
  }, []);

  const refreshTemplates = useCallback(async () => {
    const requestId = ++templateRequestId.current;
    setTemplatesLoading(true);
    try {
      const { data } = await getResumeStudioTemplates(activeCompany);
      if (requestId !== templateRequestId.current) return;
      const activeTemplates = data?.data || [];
      setTemplates(activeTemplates);
      setTemplateId((current) => activeTemplates.some((template) => template._id === current)
        ? current
        : '');
      setTemplateError('');
    } catch {
      if (requestId === templateRequestId.current) {
        setTemplateError('Saved templates are unavailable; you can still use the built-in default.');
      }
    } finally {
      if (requestId === templateRequestId.current) setTemplatesLoading(false);
    }
  }, [activeCompany]);

  useEffect(() => {
    let active = true;
    setLoadingOptions(true);
    setError('');
    setCandidates([]);
    setRequirements([]);
    setTemplates([]);
    setCandidateIdState('');
    setRequirementId('');
    setTemplateId('');
    setResumeText('');
    setJdText('');
    setResumeFile(null);
    clearResults();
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
    refreshTemplates();

    return () => {
      active = false;
      templateRequestId.current += 1;
    };
  }, [activeCompany, clearResults, refreshTemplates]);

  const invalidateOutput = useCallback(() => {
    clearResults();
    setError('');
  }, [clearResults]);

  const setCandidateId = useCallback((value) => {
    setCandidateIdState(value);
    invalidateOutput();
  }, [invalidateOutput]);

  const updateResumeText = useCallback((value) => {
    setResumeText(value);
    invalidateOutput();
  }, [invalidateOutput]);

  const updateJdText = useCallback((value) => {
    setJdText(value);
    invalidateOutput();
  }, [invalidateOutput]);

  const updateResumeFile = useCallback((value) => {
    setResumeFile(value);
    invalidateOutput();
  }, [invalidateOutput]);

  const handleRequirementChange = useCallback((id) => {
    setRequirementId(id);
    const requirement = requirements.find((item) => item._id === id);
    setJdText(requirement ? requirementDescription(requirement) : '');
    invalidateOutput();
  }, [requirements, invalidateOutput]);

  const createInputFormData = useCallback(() => {
    const formData = new FormData();
    formData.append('jdText', jdText);
    formData.append('resumeText', resumeText);
    if (candidateId) formData.append('candidateId', candidateId);
    if (requirementId) formData.append('requirementId', requirementId);
    if (resumeFile) formData.append('resume', resumeFile);
    return formData;
  }, [candidateId, jdText, requirementId, resumeFile, resumeText]);

  const handleAnalyze = async (event) => {
    event?.preventDefault?.();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setError('');
    setSuggestionError('');
    setLoading(true);
    try {
      const { data } = await runResumeStudioAnalysis(createInputFormData(), activeCompany);
      if (data?.success) {
        setOutput(data.data);
        setBaselineMatchScore(data.data?.result?.matchScore ?? null);
        setIsRecalculated(false);
        setSuggestions([]);
        setSuggestionsGenerated(false);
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

  const handleGenerateSuggestions = async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setSuggestionError('');
    setSuggestionErrorAction('generate');
    setSuggestionsLoading(true);
    try {
      const formData = createInputFormData();
      if (templateId) formData.append('templateId', templateId);
      const { data } = await runResumeStudioSuggestions(formData, activeCompany);
      if (data?.success) {
        setSuggestions(data.data?.result?.suggestions || []);
        setSuggestionsGenerated(true);
        setRefreshCount((count) => count + 1);
      } else {
        setSuggestionError({ code: 'AI_REQUEST_FAILED', message: 'Suggestions could not be generated.', retryable: true });
      }
    } catch (requestError) {
      setSuggestionError(toAIError(requestError, 'Failed to generate resume suggestions.'));
      setSuggestionErrorAction('generate');
      setRefreshCount((count) => count + 1);
    } finally {
      requestInFlight.current = false;
      setSuggestionsLoading(false);
    }
  };

  const handleRecalculateMatch = async () => {
    const approvedSuggestions = suggestions.filter((suggestion) => (
      suggestion.status === 'accepted' && suggestion.recruiterConfirmed
    ));
    if (!approvedSuggestions.length || requestInFlight.current) return;
    requestInFlight.current = true;
    setSuggestionError('');
    setSuggestionErrorAction('recalculate');
    setRecalculating(true);
    try {
      const formData = createInputFormData();
      formData.append('approvedSuggestions', JSON.stringify(approvedSuggestions));
      const { data } = await recalculateResumeStudioMatch(formData, activeCompany);
      if (data?.success) {
        setOutput(data.data);
        setIsRecalculated(true);
        setRefreshCount((count) => count + 1);
      } else {
        setSuggestionError({ code: 'AI_REQUEST_FAILED', message: 'The updated match could not be recalculated.', retryable: true });
      }
    } catch (requestError) {
      setSuggestionError(toAIError(requestError, 'Failed to recalculate the resume match.'));
      setSuggestionErrorAction('recalculate');
      setRefreshCount((count) => count + 1);
    } finally {
      requestInFlight.current = false;
      setRecalculating(false);
    }
  };

  const updateSuggestion = useCallback((index, changes) => {
    setSuggestions((current) => current.map((suggestion, itemIndex) => (
      itemIndex === index ? { ...suggestion, ...changes } : suggestion
    )));
  }, []);

  return {
    candidates,
    requirements,
    templates,
    candidateId,
    setCandidateId,
    requirementId,
    handleRequirementChange,
    resumeText,
    setResumeText: updateResumeText,
    jdText,
    setJdText: updateJdText,
    resumeFile,
    setResumeFile: updateResumeFile,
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
  };
};

export default useResumeStudio;
