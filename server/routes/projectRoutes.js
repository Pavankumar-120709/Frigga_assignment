const express = require('express');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
} = require('../validators/projectValidator');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(createProjectValidator, validateRequest, createProject)
  .get(getProjects);

router
  .route('/:id')
  .get(projectIdValidator, validateRequest, getProjectById)
  .put(updateProjectValidator, validateRequest, updateProject)
  .delete(projectIdValidator, validateRequest, deleteProject);

module.exports = router;
