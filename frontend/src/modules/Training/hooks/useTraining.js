import { useEffect, useState } from 'react';
import moment from 'moment';
import { getAllTraining, getCandidates, createTraining, updateTraining } from '../../../services/api';
import { DEFAULT_TRAINING_FORM } from '../constants';

const useTraining = () => {
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_TRAINING_FORM);
  const [saving, setSaving] = useState(false);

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
  }, []);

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
      if (editing) await updateTraining(editing._id, payload);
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
  };
};

export default useTraining;
