import { useMemo } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdDownload, MdContentCopy, MdCheck, MdMessage } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import CandidateProfileDrawer from '../components/ui/CandidateProfileDrawer';
import CandidateFormModal from '../modules/Candidates/components/CandidateFormModal';
import useCandidates from '../modules/Candidates/hooks/useCandidates';
import { TECH_OPTIONS } from '../modules/Candidates/constants';

const Candidates = () => {
  const { user } = useAuth();
  const {
    candidates,
    total,
    page,
    pages,
    setPage,
    search,
    setSearch,
    debouncedSearch,
    filterTech,
    setFilterTech,
    loading,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    resumeFile,
    setResumeFile,
    saving,
    copiedId,
    selectedCandidateId,
    setSelectedCandidateId,
    openAdd,
    openEdit,
    handleSave,
    handleDelete,
    handleExport,
    handleCopy,
  } = useCandidates();

  const columns = useMemo(() => [
    {
      header: 'Name',
      render: (candidate) => (
        <div style={{ cursor: 'pointer' }} onClick={() => setSelectedCandidateId(candidate._id)}>
          <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{candidate.fullName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{candidate.email}</div>
        </div>
      ),
    },
    { header: 'Location', render: (candidate) => <Badge status="mock" label={candidate.location || '—'} className="badge-mock" /> },
    { header: 'Phone', accessor: 'phoneNumber' },
    { header: 'Technology', accessor: 'technology' },
    { header: 'Exp', render: (candidate) => `${candidate.experience} yr${candidate.experience !== 1 ? 's' : ''}` },
    {
      header: 'DL',
      render: (candidate) => (
        <div className="d-flex flex-wrap gap-1">
          {candidate.drivingLicense?.length > 0
            ? candidate.drivingLicense.map((license) => <Badge key={license} status="Selected" label={license} style={{ padding: '2px 6px', fontSize: '0.65rem' }} className="badge-selected" />)
            : <Badge status="Rejected" label="None" style={{ padding: '2px 6px', fontSize: '0.65rem' }} className="badge-rejected" />}
        </div>
      ),
    },
    { header: 'WhatsApp', accessor: 'whatsappNumber' },
    {
      header: 'Actions',
      render: (candidate) => (
        <div className="d-flex gap-1 align-items-center">
          {candidate.whatsappNumber && (
            <Button variant="icon" onClick={() => window.open(`https://wa.me/${candidate.whatsappNumber.replace(/\D/g, '')}`, '_blank')} title="WhatsApp Candidate" icon={<MdMessage size={15} color="#25D366" />} />
          )}
          <Button variant="icon" onClick={() => handleCopy(candidate)} title="Copy Profile" icon={copiedId === candidate._id ? <MdCheck size={15} color="var(--success)" /> : <MdContentCopy size={15} />} />
          <Button variant="icon" onClick={() => openEdit(candidate)} icon={<MdEdit size={15} />} />
          {(user?.role?.name || user?.role) === 'Admin' && (
            <Button variant="icon-danger" onClick={() => handleDelete(candidate._id)} icon={<MdDelete size={15} />} />
          )}
        </div>
      ),
    },
  ], [copiedId, user, setSelectedCandidateId, handleCopy, openEdit, handleDelete]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h5>Candidates</h5>
          <p>
            {loading ? 'Calculating...' : (
              filterTech || debouncedSearch
                ? `Found ${total} ${filterTech || ''} candidate${total !== 1 ? 's' : ''}${debouncedSearch ? ` matching "${debouncedSearch}"` : ''}`
                : `${total} total candidates in system`
            )}
          </p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn-icon" onClick={handleExport} title="Export CSV"><MdDownload /></button>
          <button className="btn-primary-crm" onClick={openAdd}><MdAdd /> Add Candidate</button>
        </div>
      </div>

      <div className="crm-card mb-3">
        <div className="d-flex flex-wrap gap-3 align-items-center">
          <div className="search-wrapper">
            <MdSearch className="search-icon" />
            <input placeholder="Search name or email…" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <select
            className="form-select form-select-sm"
            style={{ width: 140, background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
            value={filterTech}
            onChange={(event) => { setFilterTech(event.target.value); setPage(1); }}
          >
            <option value="">All Tech</option>
            {TECH_OPTIONS.map((technology) => <option key={technology}>{technology}</option>)}
          </select>
        </div>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div>
        ) : (
          <Table columns={columns} data={candidates} page={page} pages={pages} setPage={setPage} />
        )}
      </div>

      <CandidateFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        resumeFile={resumeFile}
        setResumeFile={setResumeFile}
        saving={saving}
        onSubmit={handleSave}
      />

      {selectedCandidateId && (
        <CandidateProfileDrawer
          candidateId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
        />
      )}
    </div>
  );
};

export default Candidates;
