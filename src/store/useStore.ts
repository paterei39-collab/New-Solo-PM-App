import { create } from 'zustand';
import { Project, Task, Subtask, ProjectNote, AppSettings } from '@/types';
import { projectRepo, taskRepo, subtaskRepo, notesRepo, settingsRepo } from '@/lib/db';

interface AppState {
    // State
    projects: Project[];
    activeProjectId: string | null;
    activeTaskId: string | null;
    tasks: Task[];
    subtasks: Record<string, Subtask[]>; // Map taskId -> subtasks
    projectNote: ProjectNote | null;
    settings: AppSettings;
    isLoading: boolean;

    // Actions
    init: () => Promise<void>;
    setActiveProject: (projectId: string) => Promise<void>;
    setActiveTask: (taskId: string | null) => void;
    createProject: (name: string) => Promise<void>;
    deleteProject: (id: string) => Promise<void>;
    createTask: (data: Partial<Task>) => Promise<void>;
    updateTask: (id: string, data: Partial<Task>) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    setTasks: (tasks: Task[]) => void;
    updateTasksBatch: (updates: Task[]) => Promise<void>;
    moveTask: (activeId: string, overId: string, newStatus: Task['status'], newOrder: number) => Promise<void>;
    loadSubtasks: (taskId: string) => Promise<void>;
    toggleSubtask: (subtaskId: string, isDone: boolean) => Promise<void>;
    createSubtask: (taskId: string, title: string) => Promise<void>;
    deleteSubtask: (subId: string, taskId: string) => Promise<void>;
    saveNote: (content: string) => Promise<void>;
    togglePanel: (panel: 'left' | 'right') => void;
    updateSettings: (data: Partial<AppSettings>) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
    projects: [],
    activeProjectId: null,
    activeTaskId: null,
    tasks: [],
    subtasks: {},
    projectNote: null,
    settings: {
        theme: 'system',
        panelState: { leftOpen: true, rightOpen: true }
    },
    isLoading: true,

    init: async () => {
        // Load settings
        let settings = await settingsRepo.get();
        if (!settings) {
            settings = {
                theme: 'system',
                panelState: { leftOpen: true, rightOpen: true }
            };
            await settingsRepo.save(settings);
        }

        const projects = await projectRepo.getAll();
        set({ settings, projects, isLoading: false });

        // Load last project
        if (settings.lastProjectId) {
            const exists = projects.find(p => p.id === settings.lastProjectId);
            if (exists && exists.id) {
                await get().setActiveProject(exists.id);
            } else if (projects.length > 0 && projects[0].id) {
                await get().setActiveProject(projects[0].id);
            }
        } else if (projects.length > 0 && projects[0].id) {
            await get().setActiveProject(projects[0].id);
        }
    },

    setActiveProject: async (projectId) => {
        const tasks = await taskRepo.getAllByProject(projectId);
        const note = await notesRepo.getByProject(projectId);

        // Load subtasks for all tasks in view (needed for progress bars)
        // Could be heavy if thousands of tasks, but for MVP local this is fine.
        const subtasksMap: Record<string, Subtask[]> = {};
        for (const t of tasks) {
            if (t.id) {
                subtasksMap[t.id] = await subtaskRepo.getAllByTask(t.id);
            }
        }

        set({
            activeProjectId: projectId,
            activeTaskId: null,
            tasks,
            projectNote: note || { projectId, content: '', updatedAt: new Date().toISOString() },
            subtasks: subtasksMap
        });

        // Save preference
        const { settings } = get();
        await settingsRepo.save({ ...settings, lastProjectId: projectId });
    },

    setActiveTask: (taskId) => set({ activeTaskId: taskId }),

    createProject: async (name) => {
        const newProject: Project = {
            id: crypto.randomUUID(),
            name,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        await projectRepo.create(newProject);
        set(state => ({ projects: [...state.projects, newProject] }));
        await get().setActiveProject(newProject.id!);
    },

    deleteProject: async (id) => {
        await projectRepo.delete(id);
        set(state => ({ projects: state.projects.filter(p => p.id !== id) }));
        const { activeProjectId, projects } = get();
        if (activeProjectId === id) {
            if (projects.length > 0 && projects[0].id) {
                await get().setActiveProject(projects[0].id);
            } else {
                set({ activeProjectId: null, tasks: [], subtasks: {}, projectNote: null });
            }
        }
    },

    createTask: async (data) => {
        const { activeProjectId } = get();
        if (!activeProjectId) return;

        // Find max order
        const currentTasks = get().tasks;
        const maxOrder = currentTasks.length > 0 ? Math.max(...currentTasks.map(t => t.order)) : 0;

        const newTask: Task = {
            id: crypto.randomUUID(),
            projectId: activeProjectId,
            title: data.title || 'New Task',
            description: data.description || '',
            status: 'todo',
            order: maxOrder + 10000, // naive spacing
            priority: data.priority || 'medium',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...data
        } as Task;

        await taskRepo.create(newTask);
        set(state => ({ tasks: [...state.tasks, newTask] }));
    },

    updateTask: async (id, data) => {
        await taskRepo.update(id, { ...data, updatedAt: new Date().toISOString() });

        // Optimistic update
        set(state => ({
            tasks: state.tasks.map(t => t.id === id ? { ...t, ...data } : t)
        }));

        // If status changed to complete, auto-complete subtasks
        if (data.status === 'complete') {
            const subtasks = get().subtasks[id] || [];
            const updates = subtasks.filter(s => !s.isDone).map(async s => {
                if (s.id) {
                    await subtaskRepo.update(s.id, { isDone: true, updatedAt: new Date().toISOString() });
                }
            });
            await Promise.all(updates);
            // refresh subtasks
            await get().loadSubtasks(id);
        }
    },

    deleteTask: async (id) => {
        await taskRepo.delete(id);
        set(state => ({ tasks: state.tasks.filter(t => t.id !== id) }));
    },

    setTasks: (tasks) => set({ tasks }),

    updateTasksBatch: async (updates) => {
        // Optimistic
        set(state => ({
            tasks: state.tasks.map(t => {
                const u = updates.find(up => up.id === t.id);
                return u ? { ...t, ...u } : t;
            })
        }));

        const reorderList = updates.map(u => ({ id: u.id!, order: u.order!, status: u.status! }));
        await taskRepo.reorderBatch(reorderList);

        // Check completions
        const completed = updates.filter(u => u.status === 'complete');
        for (const t of completed) {
            if (t.id) {
                const subtasks = get().subtasks[t.id] || [];
                if (subtasks.some(s => !s.isDone)) {
                    const subs = subtasks.filter(s => !s.isDone).map(async s => {
                        if (s.id) await subtaskRepo.update(s.id, { isDone: true, updatedAt: new Date().toISOString() });
                    });
                    await Promise.all(subs);
                    await get().loadSubtasks(t.id);
                }
            }
        }
    },

    moveTask: async (activeId, overId, newStatus, newOrder) => {
        // This is called AFTER the drag ends and new order is calculated
        await taskRepo.update(activeId, { status: newStatus, order: newOrder, updatedAt: new Date().toISOString() });

        // Update local state is tricky here because calling `setActiveProject` reloads everything which ensures consistency,
        // but might be jittery. Ideally we modify local state to match then sync.
        // For now, let's assume the component updates state optimistically during drag, 
        // and this just persists it.
        // But we should sync state to DB just in case.
        set(state => ({
            tasks: state.tasks.map(t => t.id === activeId ? { ...t, status: newStatus, order: newOrder } : t)
        }));

        if (newStatus === 'complete') {
            // Check if it WASN'T complete before
            const task = get().tasks.find(t => t.id === activeId);
            if (task && task.status !== 'complete') {
                // Auto-complete subtasks
                const subtasks = get().subtasks[activeId] || [];
                const updates = subtasks.filter(s => !s.isDone).map(async s => {
                    if (s.id) {
                        await subtaskRepo.update(s.id, { isDone: true, updatedAt: new Date().toISOString() });
                    }
                });
                await Promise.all(updates);
                await get().loadSubtasks(activeId);
            }
        }
    },

    loadSubtasks: async (taskId) => {
        const subs = await subtaskRepo.getAllByTask(taskId);
        set(state => ({
            subtasks: { ...state.subtasks, [taskId]: subs }
        }));
    },

    toggleSubtask: async (subId, isDone) => {
        await subtaskRepo.update(subId, { isDone, updatedAt: new Date().toISOString() });
        // Update local
        set(state => {
            const newSubs = { ...state.subtasks };
            for (const taskId in newSubs) {
                newSubs[taskId] = newSubs[taskId].map(s => s.id === subId ? { ...s, isDone } : s);
            }
            return { subtasks: newSubs };
        });
    },

    createSubtask: async (taskId: string, title: string) => {
        const currentSubs = get().subtasks[taskId] || [];
        const maxOrder = currentSubs.length > 0 ? Math.max(...currentSubs.map(s => s.order)) : 0;

        const newSub: Subtask = {
            id: crypto.randomUUID(),
            taskId,
            title,
            isDone: false,
            order: maxOrder + 10000,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await subtaskRepo.create(newSub);
        set(state => ({
            subtasks: { ...state.subtasks, [taskId]: [...(state.subtasks[taskId] || []), newSub] }
        }));
    },

    deleteSubtask: async (subId: string, taskId: string) => {
        await subtaskRepo.delete(subId);
        set(state => ({
            subtasks: { ...state.subtasks, [taskId]: state.subtasks[taskId].filter(s => s.id !== subId) }
        }));
    },


    saveNote: async (content) => {
        const { projectNote, activeProjectId } = get();
        if (!activeProjectId) return;

        const note: ProjectNote = {
            ...projectNote,
            projectId: activeProjectId,
            content,
            updatedAt: new Date().toISOString()
        };

        await notesRepo.save(note);
        set({ projectNote: note });
    },

    togglePanel: (panel) => {
        const { settings } = get();
        const newPanelState = { ...settings.panelState };
        if (panel === 'left') newPanelState.leftOpen = !newPanelState.leftOpen;
        if (panel === 'right') newPanelState.rightOpen = !newPanelState.rightOpen;

        set({ settings: { ...settings, panelState: newPanelState } });
        settingsRepo.save({ ...settings, panelState: newPanelState });
    },

    updateSettings: async (data) => {
        const { settings } = get();
        const newSettings = { ...settings, ...data };
        await settingsRepo.save(newSettings);
        set({ settings: newSettings });
    }

}));
