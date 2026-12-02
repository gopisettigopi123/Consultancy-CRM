import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createRole,
  deletePermission,
  deleteRole,
  getPermissions,
  getRoles,
  updateRole,
} from '../api';
import { EMPTY_ROLE_FORM } from '../constants';
import { useDeleteConfirmation } from '../../../context/DeleteConfirmationContext';

const usePermissions = () => {
  const { requestDelete } = useDeleteConfirmation();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('roles');
  const [editingRole, setEditingRole] = useState(null);
  const [roleForm, setRoleForm] = useState(EMPTY_ROLE_FORM);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rolesResponse, permissionsResponse] = await Promise.all([getRoles(), getPermissions()]);
      setRoles(rolesResponse.data.data);
      setPermissions(permissionsResponse.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (role = null) => {
    if (role) {
      setEditingRole(role);
      setRoleForm({
        name: role.name,
        description: role.description || '',
        permissions: role.permissions.map((permission) => permission._id),
      });
    } else {
      setEditingRole(null);
      setRoleForm({ ...EMPTY_ROLE_FORM, permissions: [] });
    }
    setShowModal(true);
  };

  const handleDeleteRole = (role) => {
    requestDelete({
      item: role,
      itemName: role.name,
      itemType: 'Role',
      message: 'Users assigned to this role may lose access. This action cannot be undone.',
      onConfirm: async (item) => {
        await deleteRole(item._id);
        await fetchData();
      },
    });
  };

  const handleDeletePermission = (permission) => {
    requestDelete({
      item: permission,
      itemName: permission.name,
      itemType: 'System permission',
      message: 'This permission will be removed from every role and cannot be restored.',
      onConfirm: async (item) => {
        await deletePermission(item._id);
        await fetchData();
      },
    });
  };

  const handleTogglePermission = (permissionId) => {
    setRoleForm((previous) => {
      const hasPermission = previous.permissions.includes(permissionId);
      if (hasPermission) {
        return { ...previous, permissions: previous.permissions.filter((id) => id !== permissionId) };
      }
      return { ...previous, permissions: [...previous.permissions, permissionId] };
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingRole) {
        await updateRole(editingRole._id, roleForm);
      } else {
        await createRole(roleForm);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const groupedPermissions = useMemo(() => permissions.reduce((groups, permission) => {
    if (!groups[permission.module]) groups[permission.module] = [];
    groups[permission.module].push(permission);
    return groups;
  }, {}), [permissions]);

  return {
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
  };
};

export default usePermissions;
