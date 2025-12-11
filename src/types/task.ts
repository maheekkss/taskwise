import type { Timestamp } from 'firebase/firestore';

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  taskName: string;
  deadline: Timestamp;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
}
