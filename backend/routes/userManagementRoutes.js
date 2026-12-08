const express = require('express');
const router = express.Router();
const {
    getPermissions, createPermission, deletePermission,
    getRoles, createRole, updateRole, deleteRole,
    getUsers, createUser, updateUserRole, deleteUser,
} = require('../controllers/userManagementController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');

const manageUsers = allowAccess({
    roles: ['Admin Team'],
    permissions: ['manage_users'],
});
const manageRoles = allowAccess({
    roles: ['Admin Team'],
    permissions: ['manage_roles'],
});

router.use(protect);

router.route('/permissions')
    .get(manageRoles, getPermissions)
    .post(manageRoles, validateBody({
        allowed: ['name', 'slug', 'module'],
        required: ['name', 'slug', 'module'],
    }), createPermission);
router.route('/permissions/:id').delete(manageRoles, validateObjectIdParams('id'), deletePermission);

router.route('/roles')
    .get(manageRoles, getRoles)
    .post(manageRoles, validateBody({
        allowed: ['name', 'permissions', 'description'],
        required: ['name'],
    }), createRole);
router.route('/roles/:id')
    .put(manageRoles, validateObjectIdParams('id'), validateBody({
        allowed: ['name', 'permissions', 'description'],
    }), updateRole)
    .delete(manageRoles, validateObjectIdParams('id'), deleteRole);

router.route('/users')
    .get(manageUsers, getUsers)
    .post(manageUsers, validateBody({
        allowed: ['name', 'email', 'password', 'role', 'allowedCompanies'],
        required: ['name', 'email', 'password', 'role'],
        objectIds: ['role'],
    }), createUser);
router.route('/users/:id').delete(manageUsers, validateObjectIdParams('id'), deleteUser);
router.route('/users/:id/role').put(manageUsers, validateObjectIdParams('id'), validateBody({
    allowed: ['role', 'allowedCompanies'],
    required: ['role'],
    objectIds: ['role'],
}), updateUserRole);

module.exports = router;
