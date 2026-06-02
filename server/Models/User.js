const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'must include Name']
    },
    email: { 
        type: String,
        required: [true, 'must include email'],
        unique: true 
    },
    password: { 
        type: String,
        required: [true, 'must include password']
    },
    role: {
        type: String,
        enum:['admin' , 'premium' , 'user'],
        default: 'user'
    }
}, { timestamps: true }); 

module.exports = mongoose.model('User', userSchema);