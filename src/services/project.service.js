const Project = require("../models/projectModel");
const Membership = require("../models/projectMembershipModel");
const User = require("../models/userModel");
const Task = require("../models/taskModel");

const createProject = async function(name, description, owner_id){
    if(!name || !name.trim()){
        throw new Error('Name is Required');
    }
    const newProject = new Project({
        name: name,
        description: description,
        owner: owner_id
    });
    await newProject.save();
    return {
        id:newProject._id,
        name: newProject.name,
        description: newProject.description,
        owner: newProject.owner
    };
}

const retrieveProjects = async function(ownerId){
    const projects = await Project.find({
        owner: ownerId,
        isDeleted: {$ne: true}
    });
    return projects;
}

const getProjectById = async function(projectId, userId){
    const project = await Project.findOne({_id: projectId});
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
    if(project.owner.toString() !== userId.toString()){
        const error = new Error('Unauthorized access');
        error.statusCode = 403;
        throw error;
    }
    return project;
}

const updateProject = async function(projectId, userId, updates){
    await getProjectById(projectId, userId);
    const allowedUpdates = {};
    if(updates.name !== undefined){
        if(typeof updates.name !== 'string' || !updates.name.trim()){
            const error = new Error('Name cannot be empty');
            error.statusCode = 400;
            throw error;
        }
        allowedUpdates.name = updates.name;
    }
    if(updates.description !== undefined){
        allowedUpdates.description = updates.description;
    }
    if(Object.keys(allowedUpdates).length == 0){
        const error = new Error('No valid fields provided for update');
        error.statusCode = 400;
        throw error;
    }
    const project = await Project.findOneAndUpdate({_id: projectId}, allowedUpdates, {new: true});
    return project;
}

const deleteProject = async function(projectId, userId){
    const project = await getProjectById(projectId, userId);

    project.isDeleted = true;
    project.deletedAt = new Date();
    
    await project.save();
    return project;
}

const addMember = async function(projectId, requesterId, userId, role){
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
            user: requesterId,
            role: "admin"
        });
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    const user = await User.findById(userId);
    if(!user){
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }
    if(project.owner.toString() === userId.toString()){
        const error = new Error('Already part of the Project');
        error.statusCode = 400;
        throw error;
    }
    const member = await Membership.findOne({
        project: projectId,
        user: userId
    });
    if(member){
        const error = new Error('Already part of the project');
        error.statusCode = 400;
        throw error;
    }
    const allowedMembers = ['admin', 'member'];
    if(!allowedMembers.includes(role)){
        const error = new Error('Invalid role');
        error.statusCode = 400;
        throw error;
    }

    const newMember = new Membership({
        project: projectId,
        user: userId,
        role
    })
    await newMember.save();
    return newMember;
}

const removeMember = async function(projectId, requesterId, userId){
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
        const admin = await Membership.findOne({
            project: projectId,
            user: requesterId,
            role: "admin"
        });
        if(!admin){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
        const member = await Membership.findOne({
            project: projectId,
            user: userId,
            role: "member"
        });
        if(!member){
            const error = new Error('Unauthorized access');
            error.statusCode = 403;
            throw error;
        }
    }
    if(project.owner.toString() === userId.toString()){
        const error = new Error('Invalid request');
        error.statusCode = 400;
        throw error;
    }
    const user = await Membership.findOne({
        project: projectId,
        user: userId
    });
    if(!user){
        const error = new Error('Invalid request');
        error.statusCode = 404;
        throw error;
    }
    const task = await Task.findOne({
        project: projectId,
        assignedTo:userId,
        status: {$ne : "completed"}
    });
    if(task){
        const error = new Error('Cannot remove member. Reassign their active tasks first');
        error.statusCode = 400;
        throw error;
    }
    await user.deleteOne();
    return {message: 'Member removed successfully'};
}

module.exports = {
    createProject,
    retrieveProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addMember,
    removeMember
}