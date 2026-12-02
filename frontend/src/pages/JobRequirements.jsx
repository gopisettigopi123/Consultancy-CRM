import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import { useCompany } from '../context/CompanyContext';
import { MdWorkOutline, MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import JobRequirementFormModal from '../modules/JobRequirements/components/JobRequirementFormModal';
import useJobRequirements from '../modules/JobRequirements/hooks/useJobRequirements';

const JobRequirements = () => {
  const { activeCompany } = useCompany();
  const {
    requirements,
    vendors,
    loading,
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    saving,
    error,
    openAdd,
    openEdit,
    handleSubmit,
    handleDelete,
  } = useJobRequirements(activeCompany);

  const columns = [
    { header: 'Code', render: (requirement) => <span className="fw-bold text-primary">{requirement.requirementCode}</span> },
    {
      header: 'Job Title',
      render: (requirement) => (
        <div>
          <div className="fw-semibold">{requirement.jobTitle}</div>
          <small className="text-muted-crm">{requirement.clientName} {requirement.location ? `• ${requirement.location}` : ''}</small>
        </div>
      ),
    },
    { header: 'Type / Rate', render: (requirement) => `${requirement.employmentType || '—'} ${requirement.rate ? `• ${requirement.rate}` : ''}` },
    {
      header: 'Skills',
      render: (requirement) => (
        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 220 }}>
          {(requirement.mandatorySkills || []).slice(0, 3).map((skill, index) => (
            <span key={index} className="badge bg-primary-subtle text-primary">{skill}</span>
          ))}
        </div>
      ),
    },
    {
      header: 'Priority',
      render: (requirement) => (
        <Badge
          status={requirement.priority === 'High' ? 'Rejected' : requirement.priority === 'Medium' ? 'Upcoming' : 'Selected'}
          label={requirement.priority}
        />
      ),
    },
    {
      header: 'Status',
      render: (requirement) => (
        <Badge
          status={requirement.status === 'Filled' ? 'Selected' : requirement.status === 'Closed' ? 'Rejected' : 'Upcoming'}
          label={requirement.status}
        />
      ),
    },
    {
      header: 'Actions',
      render: (requirement) => (
        <div className="d-flex gap-1">
          <button className="btn-icon" title="Edit" onClick={() => openEdit(requirement)}><MdEdit size={17} /></button>
          <button className="btn-icon text-danger" title="Delete" onClick={() => handleDelete(requirement._id)}><MdDelete size={17} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <MdWorkOutline className="text-primary" /> Centralized Job Requirements
          </h4>
          <p className="text-muted-crm mb-0">Store, track, and manage all incoming client &amp; vendor JDs.</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-1" onClick={openAdd}>
          <MdAdd size={18} /> Add Requirement
        </button>
      </div>

      <div className="crm-card mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="search-wrapper">
              <MdSearch className="search-icon" />
              <input
                placeholder="Search by title, client, code, or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Filled">Filled</option>
              <option value="On Hold">On Hold</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-4 text-muted-crm">Loading job requirements...</div>
        ) : (
          <Table columns={columns} data={requirements} keyField="_id" />
        )}
      </div>

      <JobRequirementFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        vendors={vendors}
        error={error}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default JobRequirements;
