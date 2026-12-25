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
    }
}, {timestamps: true});

const Project = mongoose.model('Project', projectModel);
module.exports = Project;