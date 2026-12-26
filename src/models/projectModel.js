const mongoose = require('mongoose');

const projectModel = new mongoose.Schema({
    name:{
        type: String,
        trim: true,
        required: true,
    },
    description:{
        type: String,
    },
    owner: {
        type : mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, {timestamps: true});

const Project = mongoose.model('Project', projectModel);
module.exports = Project;