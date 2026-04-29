import { pool } from '../db.js';
import type {
  ClassOverviewRow,
  ExistingCompletionRow,
  RewardLockRow,
  RewardRow,
  StudentBoardRow,
  StudentExperienceRow,
  StudentRow,
  TaskPointsRow,
  TaskTemplateRow
} from '../types.js';

function calculateLevel(experience: number) {
  return Math.max(1, Math.floor(experience / 100) + 1);
}

function resolvePetStage(level: number) {
  if (level >= 8) return '守护者';
  if (level >= 5) return '闪耀期';
  if (level >= 3) return '成长期';
  return '初始期';
}

export async function getStudentDashboard(studentId: number) {
  const [studentRows] = await pool.query<StudentRow[]>(
    `SELECT id, name, grade, points, level, experience, pet_name, pet_stage, pet_mood
     FROM students
     WHERE id = ?`,
    [studentId]
  );

  const [taskRows] = await pool.query<Array<TaskTemplateRow & { status: 'pending' | 'done' }>>(
    `SELECT t.id, t.title, t.points, t.energy_cost, t.target_frequency,
            CASE WHEN dc.id IS NULL THEN 'pending' ELSE 'done' END AS status
     FROM task_templates t
     LEFT JOIN daily_completions dc
       ON dc.task_id = t.id
      AND dc.student_id = ?
      AND dc.completion_date = CURRENT_DATE()
     WHERE t.is_active = 1
     ORDER BY t.id DESC`,
    [studentId]
  );

  const [rewardRows] = await pool.query<RewardRow[]>(
    `SELECT id, title, cost_points, stock
     FROM rewards
     WHERE is_active = 1
     ORDER BY cost_points ASC`
  );

  const completedTasks = taskRows.filter((task) => task.status === 'done').length;
  const totalTasks = taskRows.length;

  return {
    student: studentRows[0],
    dailySummary: {
      completedTasks,
      totalTasks,
      classProgress: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)
    },
    tasks: taskRows,
    rewards: rewardRows
  };
}

export async function getAdminOverview() {
  const [classRows] = await pool.query<ClassOverviewRow[]>(
    `SELECT c.name AS className,
            (SELECT COUNT(*) FROM students WHERE class_id = c.id) AS totalStudents,
            (SELECT COALESCE(SUM(points), 0) FROM students WHERE class_id = c.id) AS totalPointsIssued,
            c.pet_level AS petLevel,
            c.pet_stage AS petStage
     FROM classes c
     LIMIT 1`
  );

  const [taskTemplates] = await pool.query<TaskTemplateRow[]>(
    `SELECT id, title, points, energy_cost, target_frequency
     FROM task_templates
     WHERE is_active = 1
     ORDER BY id DESC`
  );

  const [rewardCatalog] = await pool.query<RewardRow[]>(
    `SELECT id, title, cost_points, stock
     FROM rewards
     WHERE is_active = 1
     ORDER BY cost_points ASC`
  );

  const [studentBoard] = await pool.query<StudentBoardRow[]>(
    `SELECT s.id, s.name, s.points, s.level,
            COUNT(dc.id) AS completed_today
     FROM students s
     LEFT JOIN daily_completions dc
       ON dc.student_id = s.id
      AND dc.completion_date = CURRENT_DATE()
     GROUP BY s.id, s.name, s.points, s.level
     ORDER BY s.points DESC, completed_today DESC`
  );

  return {
    classInfo: classRows[0],
    taskTemplates,
    rewardCatalog,
    studentBoard
  };
}

export async function createTaskTemplate(input: {
  title: string;
  points: number;
  energy_cost: number;
  target_frequency: 'daily' | 'weekly';
}) {
  await pool.execute(
    `INSERT INTO task_templates (title, points, energy_cost, target_frequency)
     VALUES (?, ?, ?, ?)`,
    [input.title, input.points, input.energy_cost, input.target_frequency]
  );
}

export async function createReward(input: {
  title: string;
  cost_points: number;
  stock: number;
}) {
  await pool.execute(
    `INSERT INTO rewards (title, cost_points, stock)
     VALUES (?, ?, ?)`,
    [input.title, input.cost_points, input.stock]
  );
}

export async function completeTaskForStudent(studentId: number, taskId: number) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [studentRows] = await connection.query<StudentExperienceRow[]>(
      `SELECT experience FROM students WHERE id = ? FOR UPDATE`,
      [studentId]
    );
    const [taskRows] = await connection.query<TaskPointsRow[]>(
      `SELECT points FROM task_templates WHERE id = ? AND is_active = 1`,
      [taskId]
    );

    const student = studentRows[0];
    const task = taskRows[0];

    if (!student || !task) {
      throw new Error('未找到对应的学生或任务');
    }

    const [existing] = await connection.query<ExistingCompletionRow[]>(
      `SELECT id
       FROM daily_completions
       WHERE student_id = ?
         AND task_id = ?
         AND completion_date = CURRENT_DATE()`,
      [studentId, taskId]
    );

    if (existing.length > 0) {
      await connection.rollback();
      return { duplicated: true };
    }

    await connection.execute(
      `INSERT INTO daily_completions (student_id, task_id, completion_date, awarded_points)
       VALUES (?, ?, CURRENT_DATE(), ?)`,
      [studentId, taskId, task.points]
    );

    const nextExperience = student.experience + task.points * 10;
    const nextLevel = calculateLevel(nextExperience);
    const nextStage = resolvePetStage(nextLevel);
    const nextMood = nextLevel % 2 === 0 ? '兴奋' : '开心';

    await connection.execute(
      `UPDATE students
       SET points = points + ?, experience = ?, level = ?, pet_stage = ?, pet_mood = ?
       WHERE id = ?`,
      [task.points, nextExperience, nextLevel, nextStage, nextMood, studentId]
    );

    await connection.execute(
      `UPDATE classes
       SET pet_experience = pet_experience + ?,
           pet_level = ?,
           pet_stage = ?
       WHERE id = 1`,
      [task.points * 8, nextLevel, nextStage]
    );

    await connection.commit();
    return { duplicated: false };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function redeemRewardForStudent(studentId: number, rewardId: number) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [studentRows] = await connection.query<TaskPointsRow[]>(
      `SELECT points FROM students WHERE id = ? FOR UPDATE`,
      [studentId]
    );
    const [rewardRows] = await connection.query<RewardLockRow[]>(
      `SELECT cost_points, stock FROM rewards WHERE id = ? AND is_active = 1 FOR UPDATE`,
      [rewardId]
    );

    const student = studentRows[0];
    const reward = rewardRows[0];

    if (!student || !reward) {
      throw new Error('未找到对应的学生或奖励');
    }

    if (reward.stock <= 0) {
      await connection.rollback();
      return { success: false, message: '奖励已经兑完了' };
    }

    if (student.points < reward.cost_points) {
      await connection.rollback();
      return { success: false, message: '积分还不够哦' };
    }

    await connection.execute(`UPDATE students SET points = points - ? WHERE id = ?`, [
      reward.cost_points,
      studentId
    ]);

    await connection.execute(`UPDATE rewards SET stock = stock - 1 WHERE id = ?`, [rewardId]);

    await connection.execute(
      `INSERT INTO redemption_records (student_id, reward_id, spent_points)
       VALUES (?, ?, ?)`,
      [studentId, rewardId, reward.cost_points]
    );

    await connection.commit();
    return { success: true, message: '奖励兑换成功' };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
