import { useCallback, useEffect, useState } from 'react';
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from '../../../services/api';
import { EMPTY_EMPLOYEE_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';
import useInlineEdit from '../../../hooks/useInlineEdit';
import { useCompany } from '../../../context/CompanyContext';

const useEmployees = () => {
  const { activeCompany } = useCompany();
  const { requestDelete } = useDeleteConfirmation();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_EMPLOYEE_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inlineEdit = useInlineEdit({
    update: (id, draft) => updateEmployee(id, {
      name: draft.name,
      role: draft.role,
      department: draft.department,
      email: draft.email,
      phone: draft.phone,
      location: draft.location,
      status: draft.status,
    }),
    itemType: 'Employee record',
    validate: (draft) => {
      if (!draft.name?.trim() || !draft.role?.trim() || !draft.email?.trim()) {
        return 'Employee name, role, and email are required.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) return 'Enter a valid employee email.';
      if (!['Active', 'On Leave', 'Terminated'].includes(draft.status)) return 'Select a valid employee status.';
      return '';
    },
    updateLocal: (id, updatedEmployee) => {
      setEmployees((current) => current.map((employee) => employee._id === id ? { ...employee, ...updatedEmployee } : employee));
    },
  });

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
  }, [activeCompany]);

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

  const handleDelete = (employee) => {
    requestDelete({
      item: employee,
      itemName: employee.name,
      itemType: 'Employee',
      message: 'This will permanently delete the employee record and cannot be undone.',
      onConfirm: async (item) => {
        await deleteEmployee(item._id);
        await fetchEmployees();
      },
    });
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
    ...inlineEdit,
  };
};

export default useEmployees;
