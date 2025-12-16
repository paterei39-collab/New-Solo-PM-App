import { Project, Task, Subtask, ProjectNote, AppSettings } from '@/types';

export interface ProjectRepo {
    getAll(): Promise<Project[]>;
    getById(id: string): Promise<Project | undefined>;
    create(project: Project): Promise<Project>;
    update(id: string, project: Partial<Project>): Promise<void>;
    delete(id: string): Promise<void>;
}

export interface TaskRepo {
    getAllByProject(projectId: string): Promise<Task[]>;
    create(task: Task): Promise<Task>;
    update(id: string, task: Partial<Task>): Promise<void>;
    delete(id: string): Promise<void>;
    reorderBatch(updates: { id: string; order: number; status: Task['status'] }[]): Promise<void>;
}

export interface SubtaskRepo {
    getAllByTask(taskId: string): Promise<Subtask[]>;
    create(subtask: Subtask): Promise<Subtask>;
    update(id: string, subtask: Partial<Subtask>): Promise<void>;
    delete(id: string): Promise<void>;
    deleteByTask(taskId: string): Promise<void>;
}

export interface NotesRepo {
    getByProject(projectId: string): Promise<ProjectNote | undefined>;
    save(note: ProjectNote): Promise<void>;
}

export interface SettingsRepo {
    get(): Promise<AppSettings | undefined>;
    save(settings: AppSettings): Promise<void>;
}
