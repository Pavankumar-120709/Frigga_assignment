const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createTaskValidator,
  updateTaskValidator,
  updateTaskStatusValidator,
  taskIdValidator,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(createTaskValidator, validateRequest, createTask)
  .get(getTasks);

router
  .route('/:id')
  .get(taskIdValidator, validateRequest, getTaskById)
  .put(updateTaskValidator, validateRequest, updateTask)
  .delete(taskIdValidator, validateRequest, deleteTask);

router.patch(
  '/:id/status',
  updateTaskStatusValidator,
  validateRequest,
  updateTaskStatus
);

module.exports = router;
