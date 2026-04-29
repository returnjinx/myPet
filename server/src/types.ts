import type { RowDataPacket } from 'mysql2/promise';

export interface StudentRow extends RowDataPacket {
  id: number;
  name: string;
  grade: string;
  points: number;
  level: number;
  experience: number;
  pet_name: string;
  pet_stage: string;
  pet_mood: string;
}

export interface TaskTemplateRow extends RowDataPacket {
  id: number;
  title: string;
  points: number;
  energy_cost: number;
  target_frequency: 'daily' | 'weekly';
}

export interface RewardRow extends RowDataPacket {
  id: number;
  title: string;
  cost_points: number;
  stock: number;
}

export interface ClassOverviewRow extends RowDataPacket {
  className: string;
  totalStudents: number;
  totalPointsIssued: number;
  petLevel: number;
  petStage: string;
}

export interface StudentBoardRow extends RowDataPacket {
  id: number;
  name: string;
  points: number;
  level: number;
  completed_today: number;
}

export interface StudentExperienceRow extends RowDataPacket {
  experience: number;
}

export interface TaskPointsRow extends RowDataPacket {
  points: number;
}

export interface ExistingCompletionRow extends RowDataPacket {
  id: number;
}

export interface RewardLockRow extends RowDataPacket {
  cost_points: number;
  stock: number;
}
