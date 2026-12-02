const sendSuccess = (res, body = {}, status = 200) => {
    res.status(status).json({ success: true, ...body });
};

const sendData = (res, data, status = 200, extra = {}) => {
    sendSuccess(res, { ...extra, data }, status);
};

module.exports = { sendSuccess, sendData };
