import { useCallback, useEffect, useState } from 'react';
import moment from 'moment';
import { getAllVendors, getCandidates } from '../../../services/api';
import { createSubmission, getSubmissions, updateSubmission } from '../api';
import { EMPTY_SUBMISSION_FORM } from '../constants';
import { useCompany } from '../../../context/CompanyContext';

const useSubmissions = () => {
  const { activeCompany } = useCompany();
  const [records, setRecords] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SUBMISSION_FORM);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [submissionResponse, candidateResponse, vendorResponse] = await Promise.all([
        getSubmissions({ status: filterStatus, page }),
        getCandidates({ limit: 200 }),
        getAllVendors(),
      ]);
      setRecords(submissionResponse.data.data);
      setTotal(submissionResponse.data.total);
      setPages(submissionResponse.data.pages);
      setCandidates(candidateResponse.data.data);
      setVendors(vendorResponse.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, page, activeCompany]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_SUBMISSION_FORM);
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      ...record,
      candidate: record.candidate?._id || record.candidate,
      vendor: record.vendor?._id || record.vendor,
      submissionDate: record.submissionDate ? moment(record.submissionDate).format('YYYY-MM-DD') : '',
    });
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateSubmission(editing._id, {
          candidate: form.candidate,
          vendor: form.vendor,
          clientName: form.clientName,
          submissionDate: form.submissionDate,
          rate: form.rate,
          status: form.status,
        });
      } else {
        await createSubmission(form);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      if (error.response?.status === 409 && error.response?.data?.duplicate) {
        const proceed = window.confirm(`${error.response.data.error}\n\nDo you still want to submit anyway?`);
        if (proceed) {
          await createSubmission({ ...form, forceCreate: true });
          setShowModal(false);
          fetchData();
          return;
        }
      } else {
        alert(error.response?.data?.error || 'Save failed');
      }
    } finally {
      setSaving(false);
    }
  };

  return {
    records,
    candidates,
    vendors,
    total,
    page,
    pages,
    setPage,
    filterStatus,
    setFilterStatus,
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

export default useSubmissions;
