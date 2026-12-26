const express = require('express');
const app = express();
const authRouter = require("./routes/auth.routes");
const projectRouter = require("./routes/project.routes");

app.use(express.json());
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/projects', projectRouter);

module.exports = app;