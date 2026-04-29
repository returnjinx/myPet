import { Router } from 'express';
import { getStudentDashboard } from '../services/progressService.js';

export const studentRouter = Router();

studentRouter.get('/dashboard/:studentId', async (req, res, next) => {
  try {
    const studentId = Number(req.params.studentId);
    const data = await getStudentDashboard(studentId);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

