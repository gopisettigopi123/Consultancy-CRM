import { useEffect, useState } from 'react';
import { getAllVendors, createVendor, updateVendor, deleteVendor } from '../../../services/api';
import { DEFAULT_VENDOR_FORM } from '../constants';

const useVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_VENDOR_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getAllVendors({ search: debouncedSearch });
      setVendors(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch]);

  const openAdd = () => {
    setEditing(null);
    setForm(DEFAULT_VENDOR_FORM);
    setShowModal(true);
  };

  const openEdit = (vendor) => {
    setEditing(vendor);
    setForm(vendor);
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) await updateVendor(editing._id, form);
      else await createVendor(form);
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor?')) return;
    await deleteVendor(id);
    fetchData();
  };

  return {
    vendors,
    search,
    setSearch,
    debouncedSearch,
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
    handleDelete,
  };
};

export default useVendors;
