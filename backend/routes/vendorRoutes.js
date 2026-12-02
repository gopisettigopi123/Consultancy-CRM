const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { getAllVendors, getVendor, createVendor, updateVendor, deleteVendor } = require('../controllers/vendorController');

const viewVendors = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['view_vendors', 'manage_vendors'],
});
const manageVendors = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['manage_vendors'],
});
const adminOnly = allowAccess({});

router.route('/')
    .get(protect, viewVendors, getAllVendors)
    .post(protect, manageVendors, createVendor);

router.route('/:id')
    .get(protect, viewVendors, getVendor)
    .put(protect, manageVendors, updateVendor)
    .delete(protect, adminOnly, deleteVendor);

module.exports = router;
