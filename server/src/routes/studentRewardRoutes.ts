import { Router } from 'express';
import { redeemRewardForStudent } from '../services/progressService.js';

export const studentRewardRouter = Router();

studentRewardRouter.post('/redeem', async (req, res, next) => {
  try {
    const { studentId, rewardId } = req.body;
    const result = await redeemRewardForStudent(Number(studentId), Number(rewardId));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

