const mongoose = require('mongoose');

const projectActivitySchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    actor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            'project_created',
            'project_updated',
            'member_added',
            'member_removed'
        ]
    },
    changes: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    }
}, {timestamps: {createdAt: true, updatedAt: false}});

const ProjectActivity = mongoose.model('ProjectActivity', projectActivitySchema);

module.exports = ProjectActivity;