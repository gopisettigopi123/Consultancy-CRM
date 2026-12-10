import { useEffect, useState } from 'react';
import { getAllVendors, createVendor, updateVendor, deleteVendor } from '../../../services/api';
import { DEFAULT_VENDOR_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useVendors = () => {
  const { activeCompany } = useCompany();
  const { requestDelete } = useDeleteConfirmation();
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_VENDOR_FORM);
  const [saving, setSaving] = useState(false);
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updateVendor(id, {
      vendorName: draft.vendorName,
      vendorCompany: draft.vendorCompany,
      technology: draft.technology,
      location: draft.location,
      rate: draft.rate,
      email: draft.email,
      client: draft.client,
    }),
    itemType: 'Vendor',
    validate: (draft) => {
      if (!draft.vendorName?.trim() || !draft.vendorCompany?.trim() || !draft.email?.trim()) {
        return 'Vendor name, company, and email are required.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) return 'Enter a valid vendor email.';
      return '';
    },
    updateLocal: (id, updatedVendor) => {
      setVendors((current) => current.map((vendor) => vendor._id === id ? { ...vendor, ...updatedVendor } : vendor));
    },
  });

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
  }, [debouncedSearch, activeCompany]);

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
      if (editing) {
        await updateVendor(editing._id, {
          vendorName: form.vendorName,
          vendorCompany: form.vendorCompany,
          technology: form.technology,
          location: form.location,
          rate: form.rate,
          email: form.email,
          client: form.client,
        });
      } else await createVendor(form);
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (vendor) => {
    requestDelete({
      item: vendor,
      itemName: vendor.vendorName || vendor.vendorCompany,
      itemType: 'Vendor',
      message: 'This vendor record will be permanently deleted and cannot be restored.',
      onConfirm: async (item) => {
        await deleteVendor(item._id);
        await fetchData();
      },
    });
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
    ...inlineEdit,
  };
};

export default useVendors;
