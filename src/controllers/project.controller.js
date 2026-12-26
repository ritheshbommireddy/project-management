const Project = require("../models/projectModel");
const projectService = require("../services/project.service");

const createProject = async (req,res) => {
    const {name, description} = req.body;
    const owner_id = req.user.userId;
    try{
        const newProject = await projectService.createProject(name, description, owner_id);
        res.status(201).json(newProject);
    }catch(error){
        res.status(400).json({error: error.message});
    }
}

const retrieveProjects = async (req,res) => {
    const ownerId = req.user.userId;
    try{
        const projects = await projectService.retrieveProjects(ownerId);
        res.status(200).json(projects);
    }catch(error){
        res.status(400).json({error: error.message});
    }
}

const getProjectById = async (req,res) => {
    const projectId = req.params.projectId;
    const userId = req.user.userId;
    try{
        const project = await projectService.getProjectById(projectId, userId);
        res.status(200).json(project);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const updateProject = async (req,res) => {
    const updates = req.body;
    const projectId = req.params.projectId;
    const userId = req.user.userId;
    try{
        const project = await projectService.updateProject(projectId,userId,updates);
        res.status(200).json(project);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const deleteProject = async (req,res) => {
    const projectId = req.params.projectId;
    const userId = req.user.userId;
    try{
        const project = await projectService.deleteProject(projectId, userId);
        res.status(200).json(project);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const addMember = async (req,res) => {
    const projectId = req.params.projectId;
    const requesterId = req.user.userId;
    const {userId, role} = req.body;
    try{
        const newMember = await projectService.addMember(projectId,requesterId, userId, role);
        res.status(201).json({newMember});
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const removeMember = async (req,res) => {
    const projectId = req.params.projectId;
    const requesterId = req.user.userId;
    const userId = req.params.userId;
    try{
        const result = await projectService.removeMember(projectId, requesterId, userId);
        res.status(200).json(result);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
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