import { useCallback, useEffect, useState } from 'react';
import {
  createCandidate,
  deleteCandidate,
  exportCandidates,
  getCandidates,
  updateCandidate,
} from '../../../services/api';
import { copyToClipboard } from '../../../utils/clipboard';
import { EMPTY_CANDIDATE_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import { useCompany } from '../../../context/CompanyContext';

const useCandidates = () => {
  const { activeCompany } = useCompany();
  const { requestDelete } = useDeleteConfirmation();
  const [candidates, setCandidates] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterTech, setFilterTech] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_CANDIDATE_FORM);
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getCandidates({ search: debouncedSearch, technology: filterTech, page });
      setCandidates(data.data);
      setTotal(data.total);
      setPages(data.pages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filterTech, page, activeCompany]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_CANDIDATE_FORM);
    setResumeFile(null);
    setShowModal(true);
  };

  const openEdit = (candidate) => {
    setEditing(candidate);
    setForm({ ...candidate, drivingLicense: candidate.drivingLicense?.join(', ') || '' });
    setResumeFile(null);
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      if (resumeFile) formData.append('resume', resumeFile);

      if (editing) {
        await updateCandidate(editing._id, form);
      } else {
        await createCandidate(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (candidate) => {
    requestDelete({
      item: candidate,
      itemName: candidate.fullName,
      itemType: 'Candidate',
      message: 'This will permanently delete the candidate and cannot be undone.',
      onConfirm: async (item) => {
        await deleteCandidate(item._id);
        await fetchData();
      },
    });
  };

  const handleExport = async () => {
    const { data } = await exportCandidates();
    const url = URL.createObjectURL(new Blob([data]));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'candidates.csv';
    anchor.click();
  };

  const handleCopy = (candidate) => {
    const lines = [
      '📋 CANDIDATE PROFILE',
      '─────────────────────────────',
      `Name        : ${candidate.fullName}`,
      `Email       : ${candidate.email}`,
      `Phone       : ${candidate.phoneNumber}`,
      `Technology  : ${candidate.technology}`,
      `Experience  : ${candidate.experience} year${candidate.experience !== 1 ? 's' : ''}`,
      `Location    : ${candidate.location || 'N/A'}`,
      `DL State(s) : ${candidate.drivingLicense?.length > 0 ? candidate.drivingLicense.join(', ') : 'None'}`,
      `WhatsApp    : ${candidate.whatsappNumber || 'N/A'}`,
      candidate.linkedinProfile ? `LinkedIn    : ${candidate.linkedinProfile}` : null,
      '─────────────────────────────',
    ].filter(Boolean).join('\n');

    copyToClipboard(lines).then((success) => {
      if (success) {
        setCopiedId(candidate._id);
        setTimeout(() => setCopiedId(null), 2000);
      } else {
        alert('Could not copy to clipboard. Please try again.');
      }
    });
  };

  return {
    candidates,
    total,
    page,
    pages,
    setPage,
    search,
    setSearch,
    debouncedSearch,
    filterTech,
    setFilterTech,
    loading,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    resumeFile,
    setResumeFile,
    saving,
    copiedId,
    selectedCandidateId,
    setSelectedCandidateId,
    openAdd,
    openEdit,
    handleSave,
    handleDelete,
    handleExport,
    handleCopy,
  };
};

export default useCandidates;
