const express = require('express');
const {
  getProfile,
  updateProfile,
  getUsers,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { updateProfileValidator } = require('../validators/authValidator');

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validateRequest, updateProfile);

module.exports = router;
