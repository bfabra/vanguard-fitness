import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Dummy users (replace with DB in production)
const users = [
  { id: 1, username: 'admin', role: 'admin' },
  { id: 2, username: 'user', role: 'user' }
];

// Only admin can list users
router.get('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  res.json(users);
});

export default router;
