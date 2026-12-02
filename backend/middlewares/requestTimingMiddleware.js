const requestTimingMiddleware = (req, res, next) => {
    const startedAt = process.hrtime.bigint();
    const originalWriteHead = res.writeHead;

    res.writeHead = function writeHeadWithTiming(...args) {
        const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
        res.setHeader('X-Response-Time-Ms', elapsedMs.toFixed(2));
        return originalWriteHead.apply(this, args);
    };

    res.on('finish', () => {
        const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
        console.info(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsedMs.toFixed(2)}ms`);
    });

    next();
};

module.exports = requestTimingMiddleware;
