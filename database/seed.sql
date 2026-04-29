USE pet_sys;

INSERT INTO classes (id, name, pet_name, pet_level, pet_experience, pet_stage)
VALUES (1, '向阳一班', '泡泡龙', 2, 85, '闪耀期');

INSERT INTO students (class_id, name, grade, points, level, experience, pet_name, pet_stage, pet_mood)
VALUES
  (1, '小米', '一年级', 36, 2, 85, '星星伙伴', '闪耀期', '兴奋'),
  (1, '小乐', '一年级', 28, 2, 62, '月亮伙伴', '初始期', '开心'),
  (1, '小诺', '一年级', 21, 1, 48, '跳跳伙伴', '初始期', '专注');

INSERT INTO task_templates (title, points, energy_cost, target_frequency)
VALUES
  ('按时起床', 3, 1, 'daily'),
  ('整理书包', 4, 1, 'daily'),
  ('独立完成作业', 8, 3, 'daily'),
  ('阅读 20 分钟', 6, 2, 'daily'),
  ('帮忙做家务', 5, 2, 'weekly');

INSERT INTO rewards (title, cost_points, stock)
VALUES
  ('贴纸礼包', 20, 12),
  ('班级徽章', 35, 6),
  ('额外故事时间', 28, 10),
  ('宠物皮肤卡', 50, 4);

INSERT INTO daily_completions (student_id, task_id, completion_date, awarded_points)
VALUES
  (1, 1, CURRENT_DATE(), 3),
  (1, 2, CURRENT_DATE(), 4),
  (1, 4, CURRENT_DATE(), 6),
  (2, 1, CURRENT_DATE(), 3),
  (2, 4, CURRENT_DATE(), 6);
