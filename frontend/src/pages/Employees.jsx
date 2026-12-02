import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import EmployeeFormModal from '../modules/Employees/components/EmployeeFormModal';
import useEmployees from '../modules/Employees/hooks/useEmployees';
import { MdEmail, MdPhone, MdLocationOn, MdAdd, MdDelete } from 'react-icons/md';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';

const Employees = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_hr'] });
  const {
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
    editingId,
    draft,
    isSaving: inlineSaving,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  } = useEmployees();

  const field = (employee, name, label, options = {}) => (
    editingId === employee._id
      ? <InlineEditField label={label} value={draft[name]} onChange={(value) => setField(name, value)} {...options} />
      : employee[name] || '—'
  );

  const columns = [
    {
      header: 'Employee',
      render: (employee) => (
        <div className="d-flex align-items-center">
          <div className="user-avatar me-2" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
            {employee.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="fw-bold">{editingId === employee._id ? field(employee, 'name', 'Employee name') : employee.name}</div>
            <div className="text-muted-crm small">{employee.employeeId}</div>
          </div>
        </div>
      ),
    },
    { header: 'Role', render: (employee) => field(employee, 'role', 'Role') },
    { header: 'Department', render: (employee) => field(employee, 'department', 'Department') },
    {
      header: 'Contact',
      render: (employee) => (
        <div style={{ fontSize: '0.8rem' }}>
          <div className="d-flex align-items-center gap-1"><MdEmail size={12} /> {field(employee, 'email', 'Email', { type: 'email' })}</div>
          <div className="d-flex align-items-center gap-1 text-muted-crm"><MdPhone size={12} /> {editingId === employee._id ? field(employee, 'phone', 'Phone') : employee.phone || '—'}</div>
        </div>
      ),
    },
    {
      header: 'Location',
      render: (employee) => (
        <div className="d-flex align-items-center gap-1 small">
          <MdLocationOn className="text-danger" /> {field(employee, 'location', 'Location')}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (employee) => (
        editingId === employee._id
          ? <InlineEditField
              label="Employee status"
              type="select"
              value={draft.status}
              options={['Active', 'On Leave', 'Terminated'].map((status) => ({ value: status, label: status }))}
              onChange={(value) => setField('status', value)}
            />
          : <Badge
              status={employee.status === 'Active' ? 'Selected' : employee.status === 'On Leave' ? 'Upcoming' : 'Rejected'}
              label={employee.status}
            />
      ),
    },
    {
      header: 'Actions',
      render: (employee) => (
        editingId === employee._id
          ? <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
          : <button className="btn-icon text-danger" title="Delete Employee" onClick={() => handleDelete(employee)}>
              <MdDelete size={18} />
            </button>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 className="fw-bold mb-1">Employee Directory</h4>
          <p className="text-muted-crm mb-0">Manage internal HR records and employee information.</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => { setError(''); setShowModal(true); }}>
          <MdAdd size={18} /> Add Employee
        </button>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-4 text-muted-crm">Loading employees...</div>
        ) : (
          <Table
            columns={columns}
            data={employees}
            keyField="_id"
            onRowDoubleClick={canEditInline ? (event, employee) => startEditing(employee, event) : undefined}
          />
        )}
      </div>

      <EmployeeFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        form={form}
        setForm={setForm}
        error={error}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Employees;
