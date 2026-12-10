import { useEffect, useState } from 'react';
import moment from 'moment';
import { getAllTraining, getCandidates, createTraining, updateTraining } from '../../../services/api';
import { DEFAULT_TRAINING_FORM } from '../constants';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useTraining = () => {
  const { activeCompany } = useCompany();
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_TRAINING_FORM);
  const [saving, setSaving] = useState(false);
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updateTraining(id, {
      batchName: draft.batchName,
      firstSession: draft.firstSession,
      secondSession: draft.secondSession,
      mockGiven: draft.mockGiven,
      movedToCallTraining: draft.movedToCallTraining,
      finalMock: draft.finalMock,
      marks: draft.marks,
      notes: draft.notes,
    }),
    itemType: 'Training record',
    validate: (draft) => draft.batchName?.trim() ? '' : 'Batch name is required.',
    updateLocal: (id, updatedRecord) => {
      setRecords((current) => current.map((record) => record._id === id ? { ...record, ...updatedRecord } : record));
    },
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [trainingRes, candidateRes] = await Promise.all([
        getAllTraining(),
        getCandidates({ limit: 200 }),
      ]);
      setRecords(trainingRes.data.data);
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
    setForm(DEFAULT_TRAINING_FORM);
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      ...record,
      candidate: record.candidate?._id || record.candidate,
      firstSession: record.firstSession ? moment(record.firstSession).format('YYYY-MM-DD') : '',
      secondSession: record.secondSession ? moment(record.secondSession).format('YYYY-MM-DD') : '',
    });
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.firstSession) delete payload.firstSession;
      if (!payload.secondSession) delete payload.secondSession;
      const updatePayload = {
        candidate: form.candidate,
        batchName: form.batchName,
        firstSession: form.firstSession,
        secondSession: form.secondSession,
        mockGiven: form.mockGiven,
        movedToCallTraining: form.movedToCallTraining,
        finalMock: form.finalMock,
        marks: form.marks,
        notes: form.notes,
      };
      if (!updatePayload.firstSession) delete updatePayload.firstSession;
      if (!updatePayload.secondSession) delete updatePayload.secondSession;
      if (editing) await updateTraining(editing._id, updatePayload);
      else await createTraining(payload);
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

export default useTraining;
