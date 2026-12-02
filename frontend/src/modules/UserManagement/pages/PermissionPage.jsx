import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import RoleFormModal from '../components/RoleFormModal';
import usePermissions from '../hooks/usePermissions';
import { MdAdd, MdEdit, MdSecurity, MdDelete } from 'react-icons/md';

const PermissionPage = () => {
  const {
    roles,
    permissions,
    loading,
    showModal,
    setShowModal,
    activeTab,
    setActiveTab,
    editingRole,
    roleForm,
    setRoleForm,
    saving,
    groupedPermissions,
    handleOpenModal,
    handleDeleteRole,
    handleDeletePermission,
    handleTogglePermission,
    handleSave,
  } = usePermissions();

  const roleColumns = [
    { header: 'Role Name', accessor: 'name', render: (role) => <div className="fw-bold text-primary">{role.name}</div> },
    { header: 'Description', accessor: 'description' },
    {
      header: 'Permissions',
      render: (role) => (
        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: '350px' }}>
          {role.permissions.map((permission) => (
            <Badge key={permission._id} status="Selected" label={permission.name} style={{ fontSize: '0.55rem', padding: '2px 6px' }} />
          ))}
        </div>
      ),
    },
    {
      header: 'Actions',
      render: (role) => (
        <div className="d-flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleOpenModal(role)} icon={<MdEdit />} label="Edit Role" />
          <Button variant="danger" size="sm" onClick={() => handleDeleteRole(role._id)} icon={<MdDelete />} label="Delete" />
        </div>
      ),
    },
  ];

  const permissionColumns = [
    { header: 'Module', accessor: 'module', render: (permission) => <Badge status="Selected" label={permission.module} /> },
    { header: 'Permission Name', accessor: 'name', render: (permission) => <div className="fw-bold">{permission.name}</div> },
    { header: 'Identifier (Slug)', accessor: 'slug', render: (permission) => <code className="text-muted small">{permission.slug}</code> },
    {
      header: 'Actions',
      render: (permission) => (
        <Button variant="danger" size="sm" onClick={() => handleDeletePermission(permission._id)} icon={<MdDelete />} label="Delete" />
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>Access Management</h4>
          <p className="text-muted-crm mb-0">Configure system roles and granular permissions.</p>
        </div>
        {activeTab === 'roles' && (
          <Button onClick={() => handleOpenModal()} icon={<MdAdd />} label="Create New Role" />
        )}
      </div>

      <div className="d-flex gap-4 border-bottom mb-4">
        <button
          className={`pb-2 border-0 bg-transparent fw-bold ${activeTab === 'roles' ? 'text-primary border-bottom border-primary border-3' : 'text-muted'}`}
          onClick={() => setActiveTab('roles')}
          style={{ transition: 'all 0.2s' }}
        >
          System Roles ({roles.length})
        </button>
        <button
          className={`pb-2 border-0 bg-transparent fw-bold ${activeTab === 'perms' ? 'text-primary border-bottom border-primary border-3' : 'text-muted'}`}
          onClick={() => setActiveTab('perms')}
          style={{ transition: 'all 0.2s' }}
        >
          System Permissions ({permissions.length})
        </button>
      </div>

      <div className="card-crm shadow-sm border-0 p-3">
        {activeTab === 'roles' ? (
          <Table columns={roleColumns} data={roles} loading={loading} />
        ) : (
          <Table columns={permissionColumns} data={permissions} loading={loading} />
        )}
      </div>

      <RoleFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editingRole={editingRole}
        roleForm={roleForm}
        setRoleForm={setRoleForm}
        groupedPermissions={groupedPermissions}
        onTogglePermission={handleTogglePermission}
        saving={saving}
        onSubmit={handleSave}
      />

      <style>{`
        .permission-item-compact:hover {
          border-color: var(--primary-color) !important;
          background-color: #f0f7ff !important;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        .cursor-pointer { cursor: pointer; }
        .border-bottom { border-bottom: 1px solid var(--border-color) !important; }
      `}</style>
    </div>
  );
};

export default PermissionPage;
