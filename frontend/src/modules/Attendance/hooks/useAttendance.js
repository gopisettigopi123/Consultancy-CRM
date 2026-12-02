import { useCallback, useEffect, useState } from 'react';
import {
  createAttendance,
  deleteAttendance,
  getAttendance,
  getEmployees,
} from '../../../services/api';
import { EMPTY_ATTENDANCE_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';

const useAttendance = () => {
  const { requestDelete } = useDeleteConfirmation();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_ATTENDANCE_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [attendanceResponse, employeeResponse] = await Promise.all([getAttendance(), getEmployees()]);
      if (attendanceResponse.data?.success) setRecords(attendanceResponse.data.data || []);
      if (employeeResponse.data?.success) setEmployees(employeeResponse.data.data || []);
    } catch (requestError) {
      console.error('Failed to load attendance:', requestError);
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
      const { data } = await createAttendance(form);
      if (data?.success) {
        setShowModal(false);
        setForm(EMPTY_ATTENDANCE_FORM);
        fetchAll();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Failed to add attendance record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (record) => {
    const employeeName = record.employee?.name || record.employeeName || 'Attendance record';
    requestDelete({
      item: record,
      itemName: employeeName,
      itemType: 'Attendance',
      message: 'This attendance record will be permanently deleted and cannot be restored.',
      onConfirm: async (item) => {
        await deleteAttendance(item._id);
        await fetchAll();
      },
    });
  };

  return {
    records,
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

export default useAttendance;
