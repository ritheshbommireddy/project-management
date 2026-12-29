const Task = require('../models/taskModel');
const Project = require("../models/projectModel");
const Membership = require("../models/projectMembershipModel");
const User = require("../models/userModel");
const mongoose = require('mongoose');
const TaskActivity = require('../models/taskActivityModel');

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
        project: projectId,
        createdBy: requesterId
    });

    await myTask.save();

    const newTaskActivity = new TaskActivity({
        task: myTask._id,
        project: projectId,
        actor: requesterId,
        action: 'task_created',
        changes: {
            title: myTask.title,
            description: myTask.description,
            status: myTask.status,
            priority: myTask.priority,
            assignedTo: myTask.assignedTo,
            dueDate: myTask.dueDate
        }
    });

    await newTaskActivity.save();

    return myTask;
}

const retrieveTasks = async function(projectId, requesterId, filters = {}){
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
    const query = {};
    if(filters.status !== undefined){
        const allowedValues = ['todo','in-progress','completed'];
        if(allowedValues.includes(filters.status)){
            query.status = filters.status;
        }else{
            const error = new Error('Invalid status query');
            error.statusCode = 400;
            throw error;
        } 
    }

    if(filters.priority !== undefined){
        const allowedValues = ['low','medium','high'];
        if(allowedValues.includes(filters.priority)){
            query.priority = filters.priority;
        }else{
            const error = new Error('Invalid priority query');
            error.statusCode = 400;
            throw error;
        }
    }

    if(filters.assignedTo !== undefined){
        if(!mongoose.Types.ObjectId.isValid(filters.assignedTo)){
            const error = new Error('Invalid User Id');
            error.statusCode = 400;
            throw error;
        }
        if(project.owner.toString() === filters.assignedTo.toString()){
            query.assignedTo = filters.assignedTo;
        }else{
            const member = await Membership.findOne({
                project: projectId,
                user: filters.assignedTo
            });
            if(member){
                query.assignedTo = filters.assignedTo;
            }else{
                const error = new Error('Invalid assigned to field');
                error.statusCode = 400;
                throw error;
            }
        }
    }

    if(filters.dueBefore !== undefined){
        const date = new Date(filters.dueBefore);
        if(Number.isNaN(date.getTime())){
            const error = new Error('Invalid due date');
            error.statusCode = 400;
            throw error;
        }
        query.dueDate = {$lte: date};
    }

    const page = (filters.page !== undefined) ? Number(filters.page) : 1;
    const limit = (filters.limit !== undefined) ? Number(filters.limit) : 10;

    if(!Number.isInteger(page) || page <= 0 || !Number.isInteger(limit) ||limit <= 0){
        const error = new Error('Invalid page or limit');
        error.statusCode = 400;
        throw error;
    }

    const skip = (page-1)*limit;

    const allowedSortFields = ['createdAt', 'dueDate','priority','title'];
    const allowedOrders = ['asc','desc'];

    const sortBy = filters.sortBy ?? 'createdAt';
    const order = filters.order ?? 'desc';

    if(!allowedSortFields.includes(sortBy)){
        const error = new Error(`Invalid sortBy field. Allowed: ${allowedSortFields.join(', ')}`);
        error.statusCode = 400;
        throw error;
    }

    if(!allowedOrders.includes(order)){
        const error = new Error(`Invalid order field. Allowed: ${allowedOrders.join(', ')}`);
        error.statusCode = 400;
        throw error;
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    
    const queryObject = {
        project: new mongoose.Types.ObjectId(projectId),
        ...query,
        isDeleted: false
    };

    let tasks;

    if(sortBy === 'priority'){
        tasks = await Task.aggregate([
            {
                $match: queryObject
            },
            {
                $addFields: {
                    priorityWeight: {
                        $switch: {
                            branches: [
                                {case: {$eq: ['$priority', 'low']}, then: 1},
                                {case: {$eq: ['$priority', 'medium']}, then: 2},
                                {case: {$eq: ['$priority', 'high']}, then: 3}
                            ],
                            default: 4
                        }
                    }
                }
            },
            {
                $sort: {
                    priorityWeight: sortOrder,
                    createdAt: -1,
                    _id: -1
                }
            },
            {$skip: skip},
            {$limit: limit},
            {
                $project:{
                    priorityWeight: 0
                }
            }
        ]);
    }else{
        tasks = await Task.find(queryObject)
            .sort({
                [sortBy]: sortOrder,
                _id: -1
            })
            .skip(skip)
            .limit(limit);
    }

    const totalTasks = await Task.countDocuments(queryObject);
    const totalPages = Math.ceil(totalTasks/ limit);

    return {
        tasks,
        currentPage: page,
        limit,
        totalTasks,
        totalPages
    };
}

const retrieveTaskById = async function(projectId, taskId, requesterId){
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

    const task = await Task.findOne({
        _id: taskId,
        project: projectId,
        isDeleted: false
    });
    if(!task){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    return task;
}

const updateTask = async function(projectId, taskId, requesterId, updates){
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
    const task = await Task.findOne({
        _id: taskId,
        project: projectId,
        isDeleted: false
    });
    if(!task){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    const member = await Membership.findOne({
        project: projectId,
        user: requesterId,
        role: "member"
    });
    if(member){
        if(task.assignedTo?.toString() !== requesterId.toString() && task.createdBy.toString() !== requesterId.toString()){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    const allowedUpdates = {};
    if(updates.title !== undefined){
        if(typeof updates.title === 'string' && updates.title.trim() !== ''){
            allowedUpdates.title = updates.title;
        }else{
            const error = new Error('Invalid title');
            error.statusCode = 400;
            throw error;
        }
    }
    if(updates.description !== undefined){
        if(typeof updates.description === 'string'){
            allowedUpdates.description = updates.description;
        }else{
            const error = new Error('Invalid description');
            error.statusCode = 400;
            throw error;
        }
    }
    if(updates.assignedTo !== undefined){
        if(updates.assignedTo === null){
            allowedUpdates.assignedTo = updates.assignedTo;
        }
        else{
            const member = await Membership.findOne({project: projectId, user: updates.assignedTo});
            if(member || project.owner.toString() === updates.assignedTo.toString()){
                allowedUpdates.assignedTo = updates.assignedTo;
            }else{
                const error = new Error('Assigned user must be a member of the project');
                error.statusCode = 400;
                throw error;
            }
        }
    }
    
    if(updates.status !== undefined){
        const allowedStatus = ['todo','in-progress','completed'];
        if(allowedStatus.includes(updates.status)){
            allowedUpdates.status = updates.status;
        }else{
            const error = new Error('Invalid status');
            error.statusCode = 400;
            throw error;
        }
    }

    if(updates.priority !== undefined){
        const allowedPriority = ['low','medium','high'];
        if(allowedPriority.includes(updates.priority)){
            allowedUpdates.priority = updates.priority;
        }else{
            const error = new Error('Invalid priority status');
            error.statusCode = 400;
            throw error;
        }
    }

    if(updates.dueDate !== undefined){
        const parsedDate = new Date(updates.dueDate);
        if(!Number.isNaN(parsedDate.getTime())){
            allowedUpdates.dueDate = updates.dueDate;
        }else{
            const error = new Error('Invalid date');
            error.statusCode = 400;
            throw error;
        }
    }

    if(Object.keys(allowedUpdates).length === 0){
        const error = new Error('No valid fields provided');
        error.statusCode = 400;
        throw error;
    }

    const oldTask = await Task.findOne({
        _id: taskId, project: projectId, isDeleted: false
    });
    const updatedTask = await Task.findOneAndUpdate(
        {_id:taskId, project: projectId, isDeleted: false},
        allowedUpdates,
        {returnDocument: 'after', runValidators: true}
    );

    const changedFields = Object.keys(allowedUpdates);
    
    
    const statusChanged = changedFields.includes('status');
    const assignmentChanged = changedFields.includes('assignedTo');

    const otherChanges = {};

    const normalize = (value) => {
        if(value instanceof mongoose.Types.ObjectId){
            return value.toString();
        }
        if(value instanceof Date){
            return value.getTime();
        }
        return value;
    }

    for(const field of changedFields){
        if(field === 'status' || field === 'assignedTo') continue;
        if(normalize(oldTask[field]) !== normalize(updatedTask[field])){
            otherChanges[field] =  {
                from: oldTask[field],
                to: updatedTask[field]
            };
        }
    }

    const activities = [];

    if(statusChanged && oldTask.status !== updatedTask.status){
        activities.push({
            task: taskId,
            project: projectId,
            actor: requesterId,
            action: 'status_changed',
            changes: {
                from: oldTask.status,
                to: updatedTask.status
            }
        });
    }

    if(assignmentChanged && normalize(oldTask.assignedTo) !== normalize(updatedTask.assignedTo)){
        activities.push({
            task: taskId,
            project: projectId,
            actor: requesterId,
            action: 'assignment_changed',
            changes: {
                from: oldTask.assignedTo,
                to: updatedTask.assignedTo
            }
        });
    }

    if(Object.keys(otherChanges).length > 0){
        activities.push({
            task: taskId,
            project: projectId,
            actor: requesterId,
            action: 'task_updated',
            changes: otherChanges
        });
    }

    await TaskActivity.insertMany(activities);

    return updatedTask;
}

const deleteTasks = async function(projectId, requesterId, taskId){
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
    const task = await Task.findOne({
        _id: taskId,
        project: projectId,
        isDeleted: false
    });
    if(!task){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.owner.toString() !== requesterId.toString()){
        const member = await Membership.findOne({
            user: requesterId,
            project: projectId
        });
        if(member?.role === 'member' && task.createdBy.toString() !== requesterId.toString()){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    await task.deleteOne();
    return {message: 'Task deleted successfully.'};
}

const retrieveTaskActivities = async function(projectId, taskId, requesterId, query){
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
    const member = await Membership.findOne({
        project: projectId,
        user: requesterId
    });
    if(project.owner.toString() !== requesterId.toString()){
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }

    const page = (query.page !== undefined) ? Number(query.page): 1;
    const limit = (query.limit !== undefined) ? Number(query.limit) : 10;

    if(!Number.isInteger(page) || page <= 0 || !Number.isInteger(limit) || limit <= 0){
        const error = new Error('Invalid page or limit');
        error.statusCode = 400;
        throw error;
    }

    const skip = (page - 1)*limit;

    const task = await Task.findOne({
        _id: taskId,
        project: projectId
    });
    if(!task){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    const taskActivity = await TaskActivity.find({
        task: taskId,
        project: projectId
    }).sort({createdAt: -1}).skip(skip).limit(limit);

    const totalActivities = await TaskActivity.countDocuments({
        task: taskId,
        project: projectId
    });

    const totalpage = Math.ceil(totalActivities/limit);

    return {
        activities: taskActivity,
        pagination: {
            totalActivities,
            currentPage: page,
            totalPages: totalpage,
            limit
        }
    }
}

const softDelete = async function(projectId, taskId, requesterId){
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
    const member = await Membership.findOne({
        project: projectId,
        user: requesterId
    });
    if(project.owner.toString() !== requesterId.toString()){
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    const task = await Task.findOne({
        project: projectId,
        _id: taskId
    });
    if(!task){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    if(task.isDeleted === true){
        const error = new Error('Task not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.owner.toString() !== requesterId.toString()){
        if(member.role === 'member'){
            if(task.createdBy.toString() !== requesterId.toString() && task.assignedTo?.toString() !== requesterId.toString()){
                const error = new Error('Unauthorized access');
                error.statusCode = 403;
                throw error;
            }
        }
    }

    const session = await mongoose.startSession();
    try{
        session.startTransaction();

        await task.updateOne(
            {isDeleted: true},
            {session}
        );

        const taskActivity = new TaskActivity({
            task: taskId,
            project: projectId,
            actor: requesterId,
            action: 'task_deleted',
            changes: {
                isDeleted: {
                    from: false,
                    to: true
                }
            }
        });
        taskActivity.save({session});

        await session.commitTransaction();

    }catch(error){
        await session.abortTransaction();
        throw error;
    }finally{
        await session.endSession();
    }
    return {message: 'Task deleted successfully'};
}

module.exports = {
    createTask,
    retrieveTasks,
    retrieveTaskById,
    updateTask,
    softDelete,
    retrieveTaskActivities,
    deleteTasks
}