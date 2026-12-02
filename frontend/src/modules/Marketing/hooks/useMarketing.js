import { useEffect, useState } from 'react';
import moment from 'moment';
import { getAllMarketing, getCandidates, createMarketing, updateMarketing } from '../../../services/api';
import { DEFAULT_MARKETING_FORM } from '../constants';

const useMarketing = () => {
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_MARKETING_FORM);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [marketingRes, candidateRes] = await Promise.all([
        getAllMarketing(),
        getCandidates({ status: 'Moved to Marketing', limit: 200 }),
      ]);
      setRecords(marketingRes.data.data);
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
    setForm(DEFAULT_MARKETING_FORM);
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      ...record,
      candidate: record.candidate?._id || record.candidate,
      marketingStartDate: record.marketingStartDate ? moment(record.marketingStartDate).format('YYYY-MM-DD') : '',
    });
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) await updateMarketing(editing._id, form);
      else await createMarketing(form);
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

export default useMarketing;
