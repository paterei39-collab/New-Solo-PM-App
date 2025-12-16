export type TaskStatus = 'todo' | 'in_progress' | 'complete';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Project {
  id?: string; // UUID or number, Dexie uses auto-increment number usually or string UUID. Spec says "id"
  name: string;
  createdAt: string; // ISO Date
  updatedAt: string;
}

export interface Task {
  id?: string; 
  projectId: string;
  title: string;
  description: string; // markdown
  status: TaskStatus;
  order: number;
  priority?: TaskPriority;
  dueDate?: string; // ISO Date
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Subtask {
  id?: string;
  taskId: string;
  title: string;
  isDone: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectNote {
  id?: string; // For Dexie
  projectId: string; // Unique index maybe
  content: string; // markdown
  updatedAt: string;
}

export interface AppSettings {
  id?: number; // Singleton, usually 1
  theme: 'light' | 'dark' | 'system';
  openRouterKey?: string;
  panelState: {
    leftOpen: boolean;
    rightOpen: boolean;
  };
  lastProjectId?: string;
}
