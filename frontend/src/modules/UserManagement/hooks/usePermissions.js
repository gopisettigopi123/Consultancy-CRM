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

const usePermissions = () => {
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

  const handleDeleteRole = async (id) => {
    if (!window.confirm('Are you sure you want to delete this role? Users assigned to this role will lose access.')) return;
    try {
      await deleteRole(id);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Delete failed');
    }
  };

  const handleDeletePermission = async (id) => {
    if (!window.confirm('CRITICAL: Deleting a system permission will remove it from ALL roles. Are you sure?')) return;
    try {
      await deletePermission(id);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Delete failed');
    }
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
