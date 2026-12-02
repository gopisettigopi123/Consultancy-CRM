const express = require('express');
const router = express.Router();
const {
    getPermissions, createPermission, deletePermission,
    getRoles, createRole, updateRole, deleteRole,
    getUsers, createUser, updateUserRole, deleteUser,
} = require('../controllers/userManagementController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');

const manageUsers = allowAccess({
    roles: ['Admin Team'],
    permissions: ['manage_users'],
});
const manageRoles = allowAccess({
    roles: ['Admin Team'],
    permissions: ['manage_roles'],
});

router.use(protect);

router.route('/permissions').get(manageRoles, getPermissions).post(manageRoles, createPermission);
router.route('/permissions/:id').delete(manageRoles, deletePermission);

router.route('/roles').get(manageRoles, getRoles).post(manageRoles, createRole);
router.route('/roles/:id').put(manageRoles, updateRole).delete(manageRoles, deleteRole);

router.route('/users').get(manageUsers, getUsers).post(manageUsers, createUser);
router.route('/users/:id').delete(manageUsers, deleteUser);
router.route('/users/:id/role').put(manageUsers, updateUserRole);

module.exports = router;
