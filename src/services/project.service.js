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

module.exports = {
    createProject,
    retrieveProjects
}