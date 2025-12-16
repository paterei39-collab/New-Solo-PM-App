import Dexie, { Table } from 'dexie';
import { Project, Task, Subtask, ProjectNote, AppSettings } from '@/types';
import { ProjectRepo, TaskRepo, SubtaskRepo, NotesRepo, SettingsRepo } from './repo-interfaces';

class VibeDB extends Dexie {
    projects!: Table<Project>;
    tasks!: Table<Task>;
    subtasks!: Table<Subtask>;
    notes!: Table<ProjectNote>;
    settings!: Table<AppSettings>;

    constructor() {
        super('VibeCoderPM');
        this.version(1).stores({
            projects: 'id, name, createdAt',
            tasks: 'id, projectId, status, order',
            subtasks: 'id, taskId, order',
            notes: 'id, projectId',
            settings: 'id'
        });
    }
}

export const db = new VibeDB();

export const projectRepo: ProjectRepo = {
    getAll: () => db.projects.toArray(),
    getById: (id) => db.projects.get(id),
    create: async (project) => {
        await db.projects.add(project);
        return project;
    },
    update: async (id, data) => {
        await db.projects.update(id, data);
    },
    delete: async (id) => {
        // Delete validation: maybe delete tasks too?
        // Minimal implementation: just delete project.
        // Ideally use transaction to delete children.
        await db.transaction('rw', db.projects, db.tasks, db.subtasks, db.notes, async () => {
            await db.projects.delete(id);
            const taskIds = await db.tasks.where('projectId').equals(id).primaryKeys();
            // Dexie doesn't accept array for delete? Iteration needed or bulkDelete
            await db.tasks.bulkDelete(taskIds as string[]);
            // Subtasks?
            // Need all subtasks for these tasks...
            for (const tid of taskIds) {
                const subIds = await db.subtasks.where('taskId').equals(tid).primaryKeys();
                await db.subtasks.bulkDelete(subIds as string[]);
            }
            const note = await db.notes.where('projectId').equals(id).first();
            if (note && note.id) await db.notes.delete(note.id);
        });
    }
};

export const taskRepo: TaskRepo = {
    getAllByProject: (projectId) => db.tasks.where('projectId').equals(projectId).sortBy('order'),
    create: async (task) => {
        await db.tasks.add(task);
        return task;
    },
    update: async (id, data) => {
        await db.tasks.update(id, data);
    },
    delete: async (id) => {
        await db.transaction('rw', db.tasks, db.subtasks, async () => {
            await db.tasks.delete(id);
            const subIds = await db.subtasks.where('taskId').equals(id).primaryKeys();
            await db.subtasks.bulkDelete(subIds as string[]);
        });
    },
    reorderBatch: async (updates) => {
        await db.transaction('rw', db.tasks, async () => {
            for (const { id, order, status } of updates) {
                await db.tasks.update(id, { order, status });
            }
        });
    }
};

export const subtaskRepo: SubtaskRepo = {
    getAllByTask: (taskId) => db.subtasks.where('taskId').equals(taskId).sortBy('order'),
    create: async (sub) => {
        await db.subtasks.add(sub);
        return sub;
    },
    update: async (id, data) => {
        await db.subtasks.update(id, data);
    },
    delete: async (id) => {
        await db.subtasks.delete(id);
    },
    deleteByTask: async (taskId) => {
        const subIds = await db.subtasks.where('taskId').equals(taskId).primaryKeys();
        await db.subtasks.bulkDelete(subIds as string[]);
    }
};

export const notesRepo: NotesRepo = {
    getByProject: (projectId) => db.notes.where('projectId').equals(projectId).first(),
    save: async (note) => {
        if (note.id) {
            await db.notes.put(note);
        } else {
            // Find existing by project if id missing? 
            const existing = await db.notes.where('projectId').equals(note.projectId).first();
            if (existing) {
                note.id = existing.id;
                await db.notes.put(note);
            } else {
                // New
                if (!note.id) note.id = crypto.randomUUID();
                await db.notes.add(note);
            }
        }
    }
};

export const settingsRepo: SettingsRepo = {
    get: async () => {
        const s = await db.settings.toArray();
        return s[0];
    },
    save: async (settings) => {
        // Singleton: id usually 1 or fixed
        if (!settings.id) settings.id = 1;
        await db.settings.put(settings);
    }
};
