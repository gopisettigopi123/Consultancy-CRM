import { useEffect, useState } from 'react';
import moment from 'moment';
import { getAllMocks, getCandidates, createMock, updateMock } from '../../../services/api';
import { DEFAULT_MOCK_FORM } from '../constants';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useMocks = () => {
  const { activeCompany } = useCompany();
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_MOCK_FORM);
  const [saving, setSaving] = useState(false);
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updateMock(id, {
      mockType: draft.mockType,
      score: draft.score,
      date: draft.date,
      status: draft.status,
      feedback: draft.feedback,
    }),
    itemType: 'Mock interview',
    validate: (draft) => {
      if (!draft.feedback?.trim()) return 'Feedback is required.';
      if (draft.score !== '' && (!Number.isFinite(Number(draft.score)) || Number(draft.score) < 0 || Number(draft.score) > 10)) {
        return 'Score must be between 0 and 10.';
      }
      if (!['Technical', 'Final'].includes(draft.mockType)) return 'Select a valid mock type.';
      if (!['Pass', 'Fail'].includes(draft.status)) return 'Select a valid mock status.';
      return '';
    },
    updateLocal: (id, updatedRecord) => {
      setRecords((current) => current.map((record) => record._id === id ? { ...record, ...updatedRecord } : record));
    },
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mockRes, candidateRes] = await Promise.all([
        getAllMocks(),
        getCandidates({ limit: 200 }),
      ]);
      setRecords(mockRes.data.data);
      setCandidates(candidateRes.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeCompany]);

  const openAdd = () => {
    setEditing(null);
    setForm(DEFAULT_MOCK_FORM);
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      ...record,
      candidate: record.candidate?._id || record.candidate,
      date: record.date ? moment(record.date).format('YYYY-MM-DD') : '',
    });
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateMock(editing._id, {
          candidate: form.candidate,
          mockType: form.mockType,
          score: form.score,
          feedback: form.feedback,
          date: form.date,
          status: form.status,
        });
      } else await createMock(form);
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return {
    records,
    candidates,
    loading,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    saving,
    openAdd,
    openEdit,
    handleSave,
    ...inlineEdit,
  };
};

export default useMocks;
