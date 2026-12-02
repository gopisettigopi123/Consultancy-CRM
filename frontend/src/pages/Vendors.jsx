import { useMemo, useState } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import VendorFormModal from '../modules/Vendors/components/VendorFormModal';
import useVendors from '../modules/Vendors/hooks/useVendors';

const Vendors = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_vendors'] });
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
    editingId,
    draft,
    isSaving: inlineSaving,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  } = useVendors();

  const renderField = (vendor, field, label, options = {}) => (
    editingId === vendor._id
      ? <InlineEditField label={label} value={draft[field]} onChange={(value) => setField(field, value)} {...options} />
      : vendor[field] || '—'
  );

  const columns = useMemo(() => [
    { header: 'Vendor Name', render: (vendor) => editingId === vendor._id ? renderField(vendor, 'vendorName', 'Vendor name') : <div style={{ fontWeight: 600 }}>{vendor.vendorName}</div> },
    { header: 'Vendor Company', render: (vendor) => renderField(vendor, 'vendorCompany', 'Vendor company') },
    { header: 'Technology', render: (vendor) => renderField(vendor, 'technology', 'Technology') },
    { header: 'Location', render: (vendor) => editingId === vendor._id ? renderField(vendor, 'location', 'Location') : <span className="status-badge badge-mock">{vendor.location || '—'}</span> },
    { header: 'Rate', render: (vendor) => editingId === vendor._id ? renderField(vendor, 'rate', 'Rate') : <span style={{ fontWeight: 600, color: 'var(--success)' }}>{vendor.rate || '—'}</span> },
    { header: 'Email', render: (vendor) => editingId === vendor._id ? renderField(vendor, 'email', 'Email', { type: 'email' }) : <span style={{ color: 'var(--text-secondary)' }}>{vendor.email}</span> },
    { header: 'Client', render: (vendor) => renderField(vendor, 'client', 'Client') },
    {
      header: 'Actions',
      render: (vendor) => (
        <div className="d-flex gap-1 align-items-center">
          {editingId === vendor._id ? (
            <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
          ) : (
            <>
              <Button variant="icon" onClick={() => openEdit(vendor)} icon={<MdEdit size={15} />} />
              {(user?.role?.name || user?.role) === 'Admin' && (
                <Button variant="icon-danger" onClick={() => handleDelete(vendor)} icon={<MdDelete size={15} />} />
              )}
            </>
          )}
        </div>
      ),
    },
  ], [user, openEdit, handleDelete, editingId, renderField, saveEditing, cancelEditing, inlineSaving]);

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
          <Table
            columns={columns}
            data={vendors}
            page={page}
            pages={pages}
            setPage={setPage}
            onRowDoubleClick={canEditInline ? (event, vendor) => startEditing(vendor, event) : undefined}
          />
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
