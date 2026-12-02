import { useCallback, useEffect, useState } from 'react';
import { createCandidatePayment, getCandidatePayments, getCandidates } from '../api';
import { EMPTY_PAYMENT_FORM } from '../constants';

const useAccountPayments = () => {
  const [candidatePayments, setCandidatePayments] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_PAYMENT_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchPayments = useCallback(async () => {
    try {
      const response = await getCandidatePayments();
      if (response.data?.success) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const formatted = response.data.data.map((payment) => {
          const dueDate = new Date(payment.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
          let timelineStatus = payment.status;
          if (payment.status !== 'Paid') {
            if (diffDays < 0) timelineStatus = 'Overdue';
            else if (diffDays <= 2) timelineStatus = 'Due in 2 Days';
            else if (diffDays <= 7) timelineStatus = 'Next Week';
            else timelineStatus = 'Upcoming';
          }
          return {
            id: payment._id,
            candidate: payment.candidate?.fullName || 'Unknown',
            company: payment.company,
            amount: `₹${Number(payment.amount).toLocaleString()}`,
            dueDate: payment.dueDate.split('T')[0],
            status: timelineStatus,
            rawStatus: payment.status,
          };
        });
        setCandidatePayments(formatted);
      }
    } catch (error) {
      console.error('Failed to fetch payments', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
    getCandidates()
      .then((response) => {
        if (response.data?.success) setCandidates(response.data.data || []);
      })
      .catch(() => {});
  }, [fetchPayments]);

  const handleOpenModal = () => {
    setForm(EMPTY_PAYMENT_FORM);
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.candidate || !form.company || !form.amount || !form.dueDate) {
      setFormError('All fields are required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await createCandidatePayment({ ...form, amount: Number(form.amount) });
      setShowModal(false);
      setLoading(true);
      await fetchPayments();
    } catch (error) {
      setFormError(error.response?.data?.error || 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  return {
    candidatePayments,
    candidates,
    loading,
    showModal,
    setShowModal,
    form,
    handleChange,
    saving,
    formError,
    handleOpenModal,
    handleSave,
  };
};

export default useAccountPayments;
