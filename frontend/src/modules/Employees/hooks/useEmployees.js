import { useCallback, useEffect, useState } from 'react';
import { createEmployee, deleteEmployee, getEmployees } from '../../../services/api';
import { EMPTY_EMPLOYEE_FORM } from '../constants';

const useEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_EMPLOYEE_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getEmployees();
      if (data?.success) setEmployees(data.data || []);
    } catch (requestError) {
      console.error('Failed to load employees:', requestError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = await createEmployee(form);
      if (data?.success) {
        setShowModal(false);
        setForm(EMPTY_EMPLOYEE_FORM);
        fetchEmployees();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to add employee.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee record?')) return;
    try {
      await deleteEmployee(id);
      fetchEmployees();
    } catch (requestError) {
      alert(requestError.response?.data?.error || 'Failed to delete employee.');
    }
  };

  return {
    employees,
    loading,
    showModal,
    setShowModal,
    form,
    setForm,
    saving,
    error,
    setError,
    handleSubmit,
    handleDelete,
  };
};

export default useEmployees;
