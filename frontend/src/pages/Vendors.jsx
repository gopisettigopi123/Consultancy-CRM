import { useMemo, useState } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import VendorFormModal from '../modules/Vendors/components/VendorFormModal';
import useVendors from '../modules/Vendors/hooks/useVendors';

const Vendors = () => {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const pages = 1;
  const {
    vendors,
    search,
    setSearch,
    debouncedSearch,
    loading,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    saving,
    openAdd,
    openEdit,
    handleSave,
    handleDelete,
  } = useVendors();

  const columns = useMemo(() => [
    { header: 'Vendor Name', render: (vendor) => <div style={{ fontWeight: 600 }}>{vendor.vendorName}</div> },
    { header: 'Vendor Company', accessor: 'vendorCompany' },
    { header: 'Technology', accessor: 'technology' },
    { header: 'Location', render: (vendor) => <span className="status-badge badge-mock">{vendor.location || '—'}</span> },
    { header: 'Rate', render: (vendor) => <span style={{ fontWeight: 600, color: 'var(--success)' }}>{vendor.rate || '—'}</span> },
    { header: 'Email', render: (vendor) => <span style={{ color: 'var(--text-secondary)' }}>{vendor.email}</span> },
    { header: 'Client', accessor: 'client' },
    {
      header: 'Actions',
      render: (vendor) => (
        <div className="d-flex gap-1 align-items-center">
          <Button variant="icon" onClick={() => openEdit(vendor)} icon={<MdEdit size={15} />} />
          {(user?.role?.name || user?.role) === 'Admin' && (
            <Button variant="icon-danger" onClick={() => handleDelete(vendor._id)} icon={<MdDelete size={15} />} />
          )}
        </div>
      ),
    },
  ], [user, openEdit, handleDelete]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h5>Vendors</h5>
          <p>
            {loading ? 'Calculating...' : (
              debouncedSearch
                ? `Found ${vendors.length} vendor${vendors.length !== 1 ? 's' : ''} matching "${debouncedSearch}"`
                : `${vendors.length} total vendors in system`
            )}
          </p>
        </div>
        <Button onClick={openAdd} variant="primary" icon={<MdAdd />} label="Add Vendor" />
      </div>

      <div className="crm-card mb-3">
        <div className="search-wrapper">
          <MdSearch className="search-icon" />
          <input placeholder="Search vendors or companies…" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div>
        ) : (
          <Table columns={columns} data={vendors} page={page} pages={pages} setPage={setPage} />
        )}
      </div>

      <VendorFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        saving={saving}
        onSave={handleSave}
      />
    </div>
  );
};

export default Vendors;
