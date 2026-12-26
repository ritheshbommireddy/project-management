const Project = require("../models/projectModel");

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

module.exports = {
    createProject,
    retrieveProjects,
    getProjectById,
    updateProject,
    deleteProject
}