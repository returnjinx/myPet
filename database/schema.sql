CREATE DATABASE IF NOT EXISTS pet_sys
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE pet_sys;

DROP TABLE IF EXISTS redemption_records;
DROP TABLE IF EXISTS daily_completions;
DROP TABLE IF EXISTS rewards;
DROP TABLE IF EXISTS task_templates;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS classes;

CREATE TABLE classes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  pet_name VARCHAR(50) NOT NULL,
  pet_level INT NOT NULL DEFAULT 1,
  pet_experience INT NOT NULL DEFAULT 0,
  pet_stage VARCHAR(50) NOT NULL DEFAULT '初始期'
);

CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  class_id INT NOT NULL,
  name VARCHAR(50) NOT NULL,
  grade VARCHAR(30) NOT NULL,
  points INT NOT NULL DEFAULT 0,
  level INT NOT NULL DEFAULT 1,
  experience INT NOT NULL DEFAULT 0,
  pet_name VARCHAR(50) NOT NULL DEFAULT '星星伙伴',
  pet_stage VARCHAR(50) NOT NULL DEFAULT '初始期',
  pet_mood VARCHAR(20) NOT NULL DEFAULT '开心',
  CONSTRAINT fk_students_class FOREIGN KEY (class_id) REFERENCES classes(id)
);

CREATE TABLE task_templates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  points INT NOT NULL,
  energy_cost INT NOT NULL DEFAULT 1,
  target_frequency ENUM('daily', 'weekly') NOT NULL DEFAULT 'daily',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rewards (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  cost_points INT NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE daily_completions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  task_id INT NOT NULL,
  completion_date DATE NOT NULL,
  awarded_points INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_completion_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_completion_task FOREIGN KEY (task_id) REFERENCES task_templates(id),
  UNIQUE KEY uniq_student_task_day (student_id, task_id, completion_date)
);

CREATE TABLE redemption_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  reward_id INT NOT NULL,
  spent_points INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_redemption_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_redemption_reward FOREIGN KEY (reward_id) REFERENCES rewards(id)
);
