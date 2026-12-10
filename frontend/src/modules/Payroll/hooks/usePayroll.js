import { useCallback, useEffect, useState } from 'react';
import { createPayroll, deletePayroll, getEmployees, getPayrolls, updatePayroll } from '../../../services/api';
import { EMPTY_PAYROLL_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const usePayroll = () => {
  const { activeCompany } = useCompany();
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
      const results = await Promise.allSettled([getPayrolls(), getEmployees()]);
      const payrollResponse = results[0].status === 'fulfilled' ? results[0].value : null;
      const employeeResponse = results[1].status === 'fulfilled' ? results[1].value : null;
      if (Array.isArray(payrollResponse?.data?.data)) {
        setPayrolls(payrollResponse.data.data.map((payroll) => ({
          ...payroll,
          employeeName: payroll.employeeName || payroll.employee_name || payroll.employee?.name || payroll.employee?.fullName || 'Unknown employee',
        })));
      }
      if (Array.isArray(employeeResponse?.data?.data)) setEmployees(employeeResponse.data.data);
      if (!payrollResponse) throw results[0].reason;
    } catch (requestError) {
      console.error('Failed to load payrolls:', requestError);
    } finally {
      setLoading(false);
    }
  }, [activeCompany]);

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
