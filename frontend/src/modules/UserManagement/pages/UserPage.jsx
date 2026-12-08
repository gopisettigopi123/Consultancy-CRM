import { useAuth } from '../../../context/AuthContext';
import Table from '../../../components/ui/Table';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import CreateUserModal from '../components/CreateUserModal';
import UpdateUserRoleModal from '../components/UpdateUserRoleModal';
import useUsers from '../hooks/useUsers';
import { MdDelete, MdShield, MdPerson, MdEmail, MdAdd } from 'react-icons/md';
import InlineEditField from '../../../components/ui/InlineEditField';
import InlineEditActions from '../../../components/ui/InlineEditActions';
import { useCompany } from '../../../context/CompanyContext';

const UserPage = () => {
  const { user: currentUser } = useAuth();
  const { companies } = useCompany();
  const {
    users,
    roles,
    loading,
    showRoleModal,
    setShowRoleModal,
    showCreateModal,
    setShowCreateModal,
    selectedUser,
    newRoleId,
    setNewRoleId,
    newCompany,
    setNewCompany,
    updating,
    newUser,
    setNewUser,
    handleOpenRoleModal,
    handleRoleUpdate,
    handleCreateUser,
    handleDeleteUser,
    editingId,
    draft,
    isSaving: inlineSaving,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  } = useUsers(currentUser);

  const columns = [
    {
      header: 'User',
      render: (user) => (
        <div className="d-flex align-items-center">
          <div className="avatar-placeholder me-3">
            <MdPerson size={20} />
          </div>
          <div>
            <div className="fw-bold">{user.name} {user._id === currentUser?._id && <span className="badge bg-primary-crm ms-1" style={{ fontSize: '0.6rem' }}>You</span>}</div>
            <div className="text-muted-crm" style={{ fontSize: '0.75rem' }}><MdEmail size={12} className="me-1" />{user.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      render: (user) => (
        editingId === user._id
          ? <InlineEditField
              label={`Role for ${user.name}`}
              type="select"
              value={draft.role?._id || ''}
              options={[{ value: '', label: 'Select role' }, ...roles.map((role) => ({ value: role._id, label: role.name }))]}
              onChange={(roleId) => setField('role', roles.find((role) => role._id === roleId) || null)}
            />
          : <Badge
              status={user.role?.name === 'Admin' ? 'Completed' : 'Upcoming'}
              label={user.role?.name || 'No Role'}
              className={user.role?.name === 'Admin' ? 'badge-completed' : 'badge-upcoming'}
            />
      ),
    },
    {
      header: 'Company',
      render: (user) => {
        const roleName = user.role?.name || user.role;
        const isAdminRole = ['Admin', 'Admin Team'].includes(roleName);
        const assignedCompanies = user.allowedCompanies || [];
        return <small className="text-muted-crm">{isAdminRole ? 'All companies' : assignedCompanies.join(', ') || 'Unassigned'}</small>;
      },
    },
    {
      header: 'Permissions',
      render: (user) => <small className="text-muted-crm">{user.role?.permissions?.length || 0} active permissions</small>,
    },
    {
      header: 'Actions',
      render: (user) => (
        <div className="d-flex gap-2">
          {editingId === user._id ? (
            <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenRoleModal(user)}
                icon={<MdShield />}
                label="Change Role"
              />
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDeleteUser(user)}
                icon={<MdDelete />}
                label="Delete"
                disabled={user._id === currentUser?._id}
                title={user._id === currentUser?._id ? 'Cannot delete self' : 'Delete User'}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>User Management</h4>
          <p className="text-muted-crm mb-0">Assign system roles and restrict each user to one company.</p>
        </div>
        <Button variant="primary" icon={<MdAdd />} onClick={() => setShowCreateModal(true)} label="Create New User" />
      </div>

      <div className="card-crm shadow-sm border-0 p-4">
        <Table columns={columns} data={users} loading={loading} onRowDoubleClick={(event, user) => startEditing(user, event)} />
      </div>

      <CreateUserModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        roles={roles}
        companies={companies}
        user={newUser}
        setUser={setNewUser}
        updating={updating}
        onSubmit={handleCreateUser}
      />

      <UpdateUserRoleModal
        show={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        user={selectedUser}
        roles={roles}
        companies={companies}
        roleId={newRoleId}
        setRoleId={setNewRoleId}
        company={newCompany}
        setCompany={setNewCompany}
        updating={updating}
        onSubmit={handleRoleUpdate}
      />

      <style>{`
        .avatar-placeholder {
          width: 40px;
          height: 40px;
          background-color: var(--primary-light);
          color: var(--primary-color);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .form-select-crm, .form-control-crm {
          border: 1px solid #e0e0e0;
          padding: 0.6rem;
          border-radius: 8px;
          font-size: 0.85rem;
        }
        .form-select-crm:focus, .form-control-crm:focus {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 0.2rem rgba(var(--primary-rgb), 0.1);
        }
        .input-group-text {
          background-color: #f8f9fa;
          border: 1px solid #e0e0e0;
          border-right: none;
          color: var(--text-secondary);
        }
        .form-control-crm {
          border-left: none;
        }
      `}</style>
    </div>
  );
};

export default UserPage;
