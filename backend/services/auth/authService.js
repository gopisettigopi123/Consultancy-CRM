const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const Role = require('../../models/Role');
const AppError = require('../../utils/AppError');
const { sendResetOTP } = require('../../utils/emailService');
const { recordActivity } = require('../dashboard/activityService');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const publicUser = (user, token) => {
    const roleName = user.role?.name || user.role;
    const isAdminRole = roleName === 'Admin' || roleName === 'Admin Team';
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        allowedCompanies: isAdminRole ? ['BNS', 'CQ', 'TB', 'ALICE'] : user.allowedCompanies,
        allowedCompanyIds: user.allowedCompanyIds || [],
        ...(token ? { token } : {}),
    };
};

const populateRole = {
    path: 'role',
    populate: { path: 'permissions' },
};

const register = async ({ name, email, password }) => {
    if (!name || !email || !password) {
        throw new AppError('Missing required fields: name, email, password', 400);
    }
    const userExists = await User.findOne({ email });
    if (userExists) throw new AppError('User already exists', 400);

    const defaultRole = await Role.findOne({ name: 'Training Team' });
    if (!defaultRole) {
        throw new AppError('Default role not initialized. Run scripts/initUserManagement.js first.', 400);
    }

    const user = await User.create({ name, email, password, role: defaultRole._id });
    const populatedUser = await User.findById(user._id).populate(populateRole);
    // Audit logging must not delay the authentication response, especially when
    // the database is remote or briefly waking up after deployment.
    void recordActivity(populatedUser._id, 'User Registered', `Registered account ${populatedUser.email}`);
    return publicUser(populatedUser, generateToken(populatedUser._id));
};

const login = async ({ email, password }) => {
    const user = await User.findOne({ email }).populate(populateRole);
    if (!user || !(await user.matchPassword(password))) {
        throw new AppError('Invalid email or password', 401);
    }
    // Do not make a successful login wait for a non-critical audit write.
    void recordActivity(user._id, 'Login Success', `Logged in as ${user.email}`);
    return publicUser(user, generateToken(user._id));
};

const getProfile = async (userId) => {
    const user = await User.findById(userId).populate(populateRole);
    if (!user) throw new AppError('User not found', 404);
    return publicUser(user);
};

const updateProfile = async (userId, { name, phone }) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    const updatedUser = await user.save();
    await updatedUser.populate(populateRole);
    return publicUser(updatedUser);
};

const forgotPassword = async (email) => {
    const user = await User.findOne({ email });
    if (!user) throw new AppError('No account with that email found', 404);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();
    await sendResetOTP(email, otp);
    return { message: 'OTP sent to email (simulated in console)' };
};

const resetPassword = async ({ email, otp, newPassword }) => {
    if (!email || !otp || !newPassword) {
        throw new AppError('Missing required fields: email, otp, newPassword', 400);
    }
    const user = await User.findOne({
        email,
        resetPasswordOTP: otp,
        resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) throw new AppError('Invalid or expired OTP', 400);

    user.password = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return { message: 'Password updated successfully' };
};

module.exports = { register, login, getProfile, updateProfile, forgotPassword, resetPassword };
