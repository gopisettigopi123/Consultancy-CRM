import { useEffect, useState } from 'react';
import moment from 'moment';
import { getAllMarketing, getCandidates, createMarketing, updateMarketing } from '../../../services/api';
import { DEFAULT_MARKETING_FORM } from '../constants';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useMarketing = () => {
  const { activeCompany } = useCompany();
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_MARKETING_FORM);
  const [saving, setSaving] = useState(false);
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updateMarketing(id, {
      marketingEmailId: draft.marketingEmailId,
      marketingStartDate: draft.marketingStartDate,
      vendorSubmissionCount: draft.vendorSubmissionCount,
      notes: draft.notes,
    }),
    itemType: 'Marketing record',
    validate: (draft) => {
      if (!draft.marketingEmailId?.trim() || !draft.marketingEmailId.includes('@')) {
        return 'Enter a valid marketing email address.';
      }
      if (!Number.isInteger(Number(draft.vendorSubmissionCount)) || Number(draft.vendorSubmissionCount) < 0) {
        return 'Submission count must be a non-negative whole number.';
      }
      return '';
    },
    updateLocal: (id, updatedRecord) => {
      setRecords((current) => current.map((record) => record._id === id ? { ...record, ...updatedRecord } : record));
    },
  });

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
  }, [activeCompany]);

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
      if (editing) {
        await updateMarketing(editing._id, {
          candidate: form.candidate,
          marketingStartDate: form.marketingStartDate,
          marketingEmailId: form.marketingEmailId,
          vendorSubmissionCount: form.vendorSubmissionCount,
          notes: form.notes,
        });
      } else await createMarketing(form);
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

export default useMarketing;
