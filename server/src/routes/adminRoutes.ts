import { Router } from 'express';
import {
  completeTaskForStudent,
  createReward,
  createTaskTemplate,
  getAdminOverview
} from '../services/progressService.js';

export const adminRouter = Router();

adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const data = await getAdminOverview();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/tasks', async (req, res, next) => {
  try {
    const { title, points, energy_cost, target_frequency } = req.body;

    if (!title || !points || !energy_cost || !target_frequency) {
      res.status(400).json({ message: '缺少必填字段' });
      return;
    }

    await createTaskTemplate({
      title,
      points: Number(points),
      energy_cost: Number(energy_cost),
      target_frequency
    });

    res.status(201).json({ message: '任务模板创建成功' });
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/rewards', async (req, res, next) => {
  try {
    const { title, cost_points, stock } = req.body;

    if (!title || !cost_points || !stock) {
      res.status(400).json({ message: '缺少必填字段' });
      return;
    }

    await createReward({
      title,
      cost_points: Number(cost_points),
      stock: Number(stock)
    });

    res.status(201).json({ message: '奖励创建成功' });
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/complete-task', async (req, res, next) => {
  try {
    const { studentId, taskId } = req.body;
    const result = await completeTaskForStudent(Number(studentId), Number(taskId));

    res.json({
      message: result.duplicated ? '今天已经记录过这个任务' : '完成记录已保存',
      duplicated: result.duplicated
    });
  } catch (error) {
    next(error);
  }
});
