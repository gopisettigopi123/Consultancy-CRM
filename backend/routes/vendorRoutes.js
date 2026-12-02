const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody, validateQuery } = require('../middlewares/validationMiddleware');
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
    .get(protect, viewVendors, validateQuery({ allowed: ['search', 'page', 'limit'] }), getAllVendors)
    .post(protect, manageVendors, validateBody({
        allowed: ['vendorName', 'technology', 'location', 'rate', 'vendorCompany', 'email', 'client', 'company'],
        required: ['vendorName', 'vendorCompany', 'email'],
    }), createVendor);

router.route('/:id')
    .get(protect, viewVendors, validateObjectIdParams('id'), getVendor)
    .put(protect, manageVendors, validateObjectIdParams('id'), validateBody({
        allowed: ['vendorName', 'technology', 'location', 'rate', 'vendorCompany', 'email', 'client', 'company'],
    }), updateVendor)
    .delete(protect, adminOnly, validateObjectIdParams('id'), deleteVendor);

module.exports = router;
