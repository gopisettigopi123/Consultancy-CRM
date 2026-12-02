import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import EmployeeFormModal from '../modules/Employees/components/EmployeeFormModal';
import useEmployees from '../modules/Employees/hooks/useEmployees';
import { MdEmail, MdPhone, MdLocationOn, MdAdd, MdDelete } from 'react-icons/md';

const Employees = () => {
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
  } = useEmployees();

  const columns = [
    {
      header: 'Employee',
      render: (employee) => (
        <div className="d-flex align-items-center">
          <div className="user-avatar me-2" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
            {employee.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="fw-bold">{employee.name}</div>
            <div className="text-muted-crm small">{employee.employeeId}</div>
          </div>
        </div>
      ),
    },
    { header: 'Role', accessor: 'role' },
    { header: 'Department', accessor: 'department' },
    {
      header: 'Contact',
      render: (employee) => (
        <div style={{ fontSize: '0.8rem' }}>
          <div className="d-flex align-items-center gap-1"><MdEmail size={12} /> {employee.email}</div>
          <div className="d-flex align-items-center gap-1 text-muted-crm"><MdPhone size={12} /> {employee.phone || '—'}</div>
        </div>
      ),
    },
    {
      header: 'Location',
      render: (employee) => (
        <div className="d-flex align-items-center gap-1 small">
          <MdLocationOn className="text-danger" /> {employee.location || '—'}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (employee) => (
        <Badge
          status={employee.status === 'Active' ? 'Selected' : employee.status === 'On Leave' ? 'Upcoming' : 'Rejected'}
          label={employee.status}
        />
      ),
    },
    {
      header: 'Actions',
      render: (employee) => (
        <button className="btn-icon text-danger" title="Delete Employee" onClick={() => handleDelete(employee._id)}>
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
          <Table columns={columns} data={employees} keyField="_id" />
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
