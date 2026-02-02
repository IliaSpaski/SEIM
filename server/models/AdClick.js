const mongoose = require('mongoose');

const AdClickSchema = new mongoose.Schema({
    sponsor: { type: mongoose.Schema.Types.ObjectId, ref: 'Sponsor', required: true },
    form: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true },
    timestamp: { type: Date, default: Date.now },
    ip: { type: String } 
});

module.exports = mongoose.model('AdClick', AdClickSchema);