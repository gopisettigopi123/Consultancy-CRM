import { useCallback, useEffect, useState } from 'react';
import {
  createInterview,
  deleteInterview,
  getCandidates,
  getInterviews,
  updateInterview,
} from '../../../services/api';
import { EMPTY_INTERVIEW_FORM } from '../constants';

const useInterviewCalendar = (activeCompany) => {
  const [interviews, setInterviews] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_INTERVIEW_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [interviewResponse, candidateResponse] = await Promise.all([
        getInterviews({ status: filterStatus || undefined }),
        getCandidates({ limit: 100 }),
      ]);
      if (interviewResponse.data?.success) setInterviews(interviewResponse.data.data || []);
      if (candidateResponse.data?.success) setCandidates(candidateResponse.data.data || []);
    } catch (requestError) {
      console.error('Failed to load interviews:', requestError);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openAdd = () => {
    setForm({ ...EMPTY_INTERVIEW_FORM, company: activeCompany || 'BNS' });
    setError('');
    setShowModal(true);
  };

  const handleCandidateSelect = (id) => {
    const found = candidates.find((candidate) => candidate._id === id);
    setForm((previous) => ({
      ...previous,
      candidate: id,
      candidateName: found ? found.fullName : previous.candidateName,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await createInterview(form);
      setShowModal(false);
      setForm(EMPTY_INTERVIEW_FORM);
      fetchAll();
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to schedule interview.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateInterview(id, { status });
      fetchAll();
    } catch (requestError) {
      alert(requestError.response?.data?.error || 'Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview event?')) return;
    try {
      await deleteInterview(id);
      fetchAll();
    } catch (requestError) {
      alert(requestError.response?.data?.error || 'Failed to delete interview.');
    }
  };

  return {
    interviews,
    candidates,
    loading,
    filterStatus,
    setFilterStatus,
    showModal,
    setShowModal,
    form,
    setForm,
    saving,
    error,
    openAdd,
    handleCandidateSelect,
    handleSubmit,
    handleStatusChange,
    handleDelete,
  };
};

export default useInterviewCalendar;
