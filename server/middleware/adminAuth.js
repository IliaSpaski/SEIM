module.exports = function (req, res, next) {
const adminKey = req.header('x-admin-key');
if (!adminKey || adminKey !== process.env.ADMIN_SECRET_KEY) {
    return res.status(401).json({ msg: 'Admin authorization denied' });
}
next();
};
