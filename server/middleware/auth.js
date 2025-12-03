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
            const user = await User.findById(decoded.user.id).select('-password');
            if (!user || !user.isActive) {
                return res.status(401).json({ msg: 'User not found or account is deactivated, authorization denied' });
            }
            req.user = user;
            req.authEntityType = 'user';
            next();
        } else if (decoded.company) {
            const company = await Company.findById(decoded.company.id).select('-password');
            if (!company) {
                return res.status(401).json({ msg: 'Company not found, authorization denied' });
            }
            req.company = company; 
            req.authEntityType = 'company';
            next();
        } else {
            return res.status(401).json({ msg: 'Token is not valid' });
        }
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
