import { useCallback, useEffect, useMemo, useState } from 'react';
import { createCandidatePayment, getCandidatePayments, getPaymentEmployees } from '../api';
import { EMPTY_PAYMENT_FORM } from '../constants';
import { useCompany } from '../../../context/CompanyContext';

const useAccountPayments = () => {
  const { activeCompany } = useCompany();
  const [payments, setPayments] = useState([]); const [employees, setEmployees] = useState([]); const [filters, setFilters] = useState({ search: '', month: '' });
  const [loading, setLoading] = useState(true); const [showModal, setShowModal] = useState(false); const [form, setForm] = useState(EMPTY_PAYMENT_FORM); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState(''); const [loadError, setLoadError] = useState('');
  const fetchAll = useCallback(async () => { setLoading(true); setLoadError(''); try { const [paymentResponse, employeeResponse] = await Promise.all([getCandidatePayments(), getPaymentEmployees()]); const paymentData = Array.isArray(paymentResponse.data?.data) ? paymentResponse.data.data : []; const employeeData = Array.isArray(employeeResponse.data?.data) ? employeeResponse.data.data : []; if (paymentResponse.data?.success) setPayments(paymentData); if (employeeResponse.data?.success) setEmployees(employeeData); if (!paymentResponse.data?.success || !employeeResponse.data?.success) setLoadError('Finance API returned an unsuccessful response.'); } catch (error) { console.error('Failed to fetch employee payments', error); setLoadError(error.response?.data?.error || 'Unable to load employee payments.'); } finally { setLoading(false); } }, [activeCompany]);
  useEffect(() => { fetchAll(); }, [fetchAll]);
  const employeePayments = useMemo(() => payments.filter((payment) => payment.employee).map((payment) => {
    const employeeName = typeof payment.employeeName === 'string'
      ? payment.employeeName
      : payment.employeeName?.name || payment.employee?.name || payment.employee?.fullName || 'Unknown';
    const employee = typeof payment.employee === 'object' ? payment.employee : (typeof payment.employeeName === 'object' ? payment.employeeName : {});
    return { ...payment, employeeName, employeeId: employee.employeeId || '', department: employee.department || '' };
  }).filter((payment) => (!filters.month || payment.month === filters.month) && (!filters.search || `${payment.employeeName} ${payment.employeeId}`.toLowerCase().includes(filters.search.toLowerCase()))), [payments, filters]);
  const handleOpenModal = () => { setForm({ ...EMPTY_PAYMENT_FORM, paymentId: `PAY-${Date.now().toString().slice(-6)}` }); setFormError(''); setShowModal(true); };
  const handleChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  const handleSave = async (event) => { event.preventDefault(); if (!form.employee || !form.month || form.basicSalary === '') { setFormError('Select an employee, month, and basic salary.'); return; } setSaving(true); setFormError(''); try { await createCandidatePayment({ ...form, amount: Number(form.basicSalary) + Number(form.allowances || 0) - Number(form.deductions || 0) }); setShowModal(false); await fetchAll(); } catch (error) { setFormError(error.response?.data?.error || 'Failed to save payment.'); } finally { setSaving(false); } };
  return { payments: employeePayments, employees, filters, setFilters, loading, loadError, showModal, setShowModal, form, handleChange, saving, formError, handleOpenModal, handleSave };
};
export default useAccountPayments;
