import { useCallback, useEffect, useState } from 'react';
import {
  createAttendance,
  deleteAttendance,
  getAttendance,
  getEmployees,
} from '../../../services/api';
import { EMPTY_ATTENDANCE_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import { useCompany } from '../../../context/CompanyContext';

const useAttendance = () => {
  const { activeCompany } = useCompany();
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
      const results = await Promise.allSettled([getAttendance(), getEmployees()]);
      const attendanceResponse = results[0].status === 'fulfilled' ? results[0].value : null;
      const employeeResponse = results[1].status === 'fulfilled' ? results[1].value : null;
      if (Array.isArray(attendanceResponse?.data?.data)) {
        setRecords(attendanceResponse.data.data.map((record) => ({
          ...record,
          employeeName: record.employeeName || record.employee_name || record.employee?.name || record.employee?.fullName || 'Unknown employee',
        })));
      }
      if (Array.isArray(employeeResponse?.data?.data)) setEmployees(employeeResponse.data.data);
      if (!attendanceResponse) throw results[0].reason;
    } catch (requestError) {
      console.error('Failed to load attendance:', requestError);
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
