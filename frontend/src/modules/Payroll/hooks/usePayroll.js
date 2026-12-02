import { useCallback, useEffect, useState } from 'react';
import { createPayroll, deletePayroll, getEmployees, getPayrolls, updatePayroll } from '../../../services/api';
import { EMPTY_PAYROLL_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import useInlineEdit from '../../../hooks/useInlineEdit';

const usePayroll = () => {
  const { requestDelete } = useDeleteConfirmation();
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_PAYROLL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updatePayroll(id, {
      amount: draft.amount,
      month: draft.month,
      disbursementDate: draft.disbursementDate,
      status: draft.status,
    }),
    itemType: 'Payroll record',
    validate: (draft) => {
      if (draft.amount === '' || !Number.isFinite(Number(draft.amount)) || Number(draft.amount) < 0) {
        return 'Enter a valid non-negative payroll amount.';
      }
      if (!draft.month?.trim()) return 'Pay period is required.';
      if (!['Paid', 'Processing', 'On Hold'].includes(draft.status)) return 'Select a valid payroll status.';
      return '';
    },
    updateLocal: (id, updatedPayroll) => {
      setPayrolls((current) => current.map((payroll) => payroll._id === id ? { ...payroll, ...updatedPayroll } : payroll));
    },
  });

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

  const handleDelete = (payroll) => {
    const employeeName = payroll.employee?.name || payroll.employeeName || 'Payroll record';
    requestDelete({
      item: payroll,
      itemName: employeeName,
      itemType: 'Payroll',
      message: 'This payroll record will be permanently deleted and cannot be restored.',
      onConfirm: async (item) => {
        await deletePayroll(item._id);
        await fetchAll();
      },
    });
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
    ...inlineEdit,
  };
};

export default usePayroll;
