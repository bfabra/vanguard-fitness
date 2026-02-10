import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Example dashboard data
const dashboardData = {
  admin: { stats: 'Admin stats', message: 'Welcome, admin!' },
  user: { stats: 'User stats', message: 'Welcome, user!' }
};

router.get('/', authenticateToken, (req, res) => {
  const role = req.user.role;
  res.json(dashboardData[role] || { stats: 'No data', message: 'Unknown role' });
});

export default router;
