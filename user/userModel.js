const mongoose = require('mongoose');

const registeredCourseSchema = new mongoose.Schema({
    registerId: { type: mongoose.Schema.Types.ObjectId },
    username: String,
    technology: String,
    totalFee: Number,
    installmentType: String,
    joinDate: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        trim: true,
    },

    password: {
        type: String,
        required: true,
        minlength: 6,
    },

    email: {
        type: String,
        required: true,
    },

    mobilenumber: {
        type: String,
    },

    isVerified: {
        type: Boolean,
        default: false,
    },

    verificationToken: {
        type: String,
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    status: {
        type: String,
        enum: ["active","completed"],
        default: "active"
    },

    registeredCourses: [registeredCourseSchema],

}, { timestamps: true });

const userModel = mongoose.model('user', userSchema);
module.exports = userModel;

