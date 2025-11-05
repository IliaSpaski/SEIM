const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Company = require('../models/Company');

module.exports = async function (req, res, next) {
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    const tokenString = token.split(' ')[1];

    try {
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);

        if (decoded.user) {
            req.user = decoded.user;
            req.authEntityType = 'user';
            const user = await User.findById(req.user.id).select('-password');
            if (!user) {
                return res.status(401).json({ msg: 'User not found, authorization denied' });
            }
            req.user.company = user.company; // Attach company ID to user object in request
            next();
        } else if (decoded.company) {
            req.company = decoded.company;
            req.authEntityType = 'company';
            next();
        } else {
            return res.status(401).json({ msg: 'Token is not valid' });
        }
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
