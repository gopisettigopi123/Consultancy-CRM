import { useCallback, useEffect, useState } from 'react';
import {
  createRequirement,
  deleteRequirement,
  getAllVendors,
  getRequirements,
  updateRequirement,
} from '../api';
import { EMPTY_REQUIREMENT_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';

const useJobRequirements = (activeCompany) => {
  const { requestDelete } = useDeleteConfirmation();
  const [requirements, setRequirements] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_REQUIREMENT_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [requirementsResponse, vendorsResponse] = await Promise.all([
        getRequirements({ status: filterStatus || undefined, search: search || undefined }),
        getAllVendors(),
      ]);
      if (requirementsResponse.data?.success) setRequirements(requirementsResponse.data.data || []);
      if (vendorsResponse.data?.success) setVendors(vendorsResponse.data.data || []);
    } catch (requestError) {
      console.error('Failed to load job requirements:', requestError);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, search, activeCompany]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_REQUIREMENT_FORM, company: activeCompany || 'BNS' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (requirement) => {
    setEditing(requirement);
    setForm({
      jobTitle: requirement.jobTitle || '',
      clientName: requirement.clientName || '',
      vendor: requirement.vendor?._id || '',
      vendorName: requirement.vendorName || '',
      company: requirement.company || 'BNS',
      experienceRequired: requirement.experienceRequired || '',
      location: requirement.location || '',
      workArrangement: requirement.workArrangement || 'Remote',
      employmentType: requirement.employmentType || 'C2C',
      rate: requirement.rate || '',
      duration: requirement.duration || '',
      mandatorySkills: Array.isArray(requirement.mandatorySkills) ? requirement.mandatorySkills.join(', ') : '',
      preferredSkills: Array.isArray(requirement.preferredSkills) ? requirement.preferredSkills.join(', ') : '',
      description: requirement.description || '',
      status: requirement.status || 'Open',
      priority: requirement.priority || 'Medium',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        await updateRequirement(editing._id, form);
      } else {
        await createRequirement(form);
      }
      setShowModal(false);
      fetchAll();
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to save requirement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (requirement) => {
    requestDelete({
      item: requirement,
      itemName: requirement.jobTitle || requirement.requirementCode,
      itemType: 'Job requirement',
      message: 'This job requirement will be permanently deleted and cannot be restored.',
      onConfirm: async (item) => {
        await deleteRequirement(item._id);
        await fetchAll();
      },
    });
  };

  return {
    requirements,
    vendors,
    loading,
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    saving,
    error,
    openAdd,
    openEdit,
    handleSubmit,
    handleDelete,
  };
};

export default useJobRequirements;
