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
    const projects = await Project.find({owner: ownerId});
    return projects;
}

const getProjectById = async function(projectId, userId){
    const project = await Project.findOne({_id: projectId});
    if(!project){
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

module.exports = {
    createProject,
    retrieveProjects,
    getProjectById
}