const mongoose = require('mongoose');

const taskActivitySchema = new mongoose.Schema({
    task: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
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
        trim: true,
        required: true,
        enum: [
            'task_created',
            'task_updated',
            'status_changed',
            'assignment-changed',
            'task-changed',
            'task_deleted'
        ]
    },
    changes: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    }
}, {
    timestamps: {createdAt: true, updatedAt: false}
});

const TaskActivity = mongoose.model('TaskActivity', taskActivitySchema);

module.exports = TaskActivity;