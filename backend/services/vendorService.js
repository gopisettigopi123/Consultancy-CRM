const Vendor = require('../models/Vendor');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');
const { contains } = require('../utils/query');

const FIELDS = ['vendorName', 'technology', 'location', 'rate', 'vendorCompany', 'email', 'client', 'company'];

const list = async (query, company) => {
    const filter = {};
    if (query.search) {
        filter.$or = [
            { vendorName: contains(query.search) },
            { vendorCompany: contains(query.search) },
        ];
    }
    const data = await Vendor.find(withCompany(filter, company)).sort({ createdAt: -1 });
    return { count: data.length, data };
};

const getById = async (id) => {
    const data = await Vendor.findById(id);
    if (!data) throw new AppError('Vendor not found', 404);
    return data;
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['vendorName', 'vendorCompany', 'email']);
    return Vendor.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    const data = await Vendor.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Vendor not found', 404);
    return data;
};

const remove = async (id) => {
    const data = await Vendor.findByIdAndDelete(id);
    if (!data) throw new AppError('Vendor not found', 404);
};

module.exports = { list, getById, create, update, remove };
