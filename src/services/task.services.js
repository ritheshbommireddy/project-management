const Task = require('../models/taskModel');
const Project = require("../models/projectModel");
const Membership = require("../models/projectMembershipModel");
const User = require("../models/userModel");

const createTask = async function(projectId, requesterId, task){
    const project = await Project.findById(projectId);
    if(!project){
        const error = new Error('Project not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.isDeleted === true){
        const error = new Error('Project not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.owner.toString() !== requesterId.toString()){
        const member = await Membership.findOne({
            project: projectId,
            user: requesterId
        });
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    const userId = task.assignedTo;
    if(userId){
        const user = await User.findById(userId);
        if(!user){
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }
        if(project.owner.toString() !== userId.toString()){
            const member = await Membership.findOne({
                project: projectId,
                user: userId
            });
            if(!member){
                const error = new Error('User is not a member of this project');
                error.statusCode = 400;
                throw error;
            }
        }
    }
    if(task.title === undefined){
        const error = new Error('Invalid task. title is a required field');
        error.statusCode = 400;
        throw error;
    }
    if(typeof task.title !== 'string' || !task.title.trim()){
        const error = new Error('Invalid title for the task');
        error.statusCode = 400;
        throw error;
    }
    const allowedFields = ['description','assignedTo','status','priority','dueDate'];
    const presentFields = {};
    for(const field of allowedFields){
        if(task[field] !== undefined){
            presentFields[field] = task[field];
        }
    }
    const myTask = new Task({
        ...presentFields,
        title: task.title.trim(),
        project: projectId
    });

    await myTask.save();
    return myTask;
}

const retrieveTasks = async function(projectId, requesterId){
    const project = await Project.findById(projectId);
    if(!project){
        const error = new Error('Project not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.isDeleted === true){
        const error = new Error('Project not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.owner.toString() !== requesterId.toString()){
        const member = await Membership.findOne({
            project: projectId,
            user: requesterId
        });
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    const tasks = await Task.find({
        project: projectId
    });
    return tasks;
}

module.exports = {
    createTask,
    retrieveTasks
}