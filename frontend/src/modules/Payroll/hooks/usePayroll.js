import { useCallback, useEffect, useState } from 'react';
import { createPayroll, deletePayroll, getEmployees, getPayrolls } from '../../../services/api';
import { EMPTY_PAYROLL_FORM } from '../constants';

const usePayroll = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_PAYROLL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [payrollResponse, employeeResponse] = await Promise.all([getPayrolls(), getEmployees()]);
      if (payrollResponse.data?.success) setPayrolls(payrollResponse.data.data || []);
      if (employeeResponse.data?.success) setEmployees(employeeResponse.data.data || []);
    } catch (requestError) {
      console.error('Failed to load payrolls:', requestError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = await createPayroll({ ...form, amount: Number(form.amount) });
      if (data?.success) {
        setShowModal(false);
        setForm(EMPTY_PAYROLL_FORM);
        fetchAll();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to add payroll record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payroll record?')) return;
    try {
      await deletePayroll(id);
      fetchAll();
    } catch (requestError) {
      alert(requestError.response?.data?.error || 'Failed to delete record.');
    }
  };

  return {
    payrolls,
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

export default usePayroll;
