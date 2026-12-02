import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import AttendanceFormModal from '../modules/Attendance/components/AttendanceFormModal';
import useAttendance from '../modules/Attendance/hooks/useAttendance';
import { MdAccessTime, MdLogin, MdLogout, MdAdd, MdDelete } from 'react-icons/md';

const Attendance = () => {
  const {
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
  } = useAttendance();

  const columns = [
    { header: 'Date', accessor: 'date' },
    { header: 'Employee', render: (record) => <span className="fw-bold">{record.employeeName}</span> },
    {
      header: 'Check In',
      render: (record) => (
        <span className="text-success small d-flex align-items-center gap-1">
          <MdLogin /> {record.checkIn || '—'}
        </span>
      ),
    },
    {
      header: 'Check Out',
      render: (record) => (
        <span className="text-danger small d-flex align-items-center gap-1">
          <MdLogout /> {record.checkOut || '—'}
        </span>
      ),
    },
    {
      header: 'Duration',
      render: (record) => (
        <span className="d-flex align-items-center gap-1 small text-muted-crm">
          <MdAccessTime /> {record.duration || '—'}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (record) => (
        <Badge
          status={record.status === 'Present' ? 'Selected' : record.status === 'Late' || record.status === 'Half Day' ? 'Upcoming' : 'Rejected'}
          label={record.status}
        />
      ),
    },
    {
      header: 'Actions',
      render: (record) => (
        <button className="btn-icon text-danger" title="Delete Record" onClick={() => handleDelete(record._id)}>
          <MdDelete size={18} />
        </button>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 className="fw-bold mb-1">Attendance Tracker</h4>
          <p className="text-muted-crm mb-0">Daily check-in/out logs for CRM staff.</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => { setError(''); setShowModal(true); }}>
          <MdAdd size={18} /> Add Attendance
        </button>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-4 text-muted-crm">Loading attendance records...</div>
        ) : (
          <Table columns={columns} data={records} keyField="_id" />
        )}
      </div>

      <AttendanceFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        employees={employees}
        form={form}
        setForm={setForm}
        error={error}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Attendance;
