"use client";
import React, { useState, useMemo } from "react";
import {
    DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors,
    DragStartEvent, DragOverEvent, DragEndEvent, TouchSensor
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates, arrayMove } from "@dnd-kit/sortable";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";
import { useStore } from "@/store/useStore";
import { Task, TaskStatus } from "@/types";
import { createPortal } from "react-dom";

export function KanbanBoard({ onTaskClick }: { onTaskClick: (t: Task) => void }) {
    const { tasks: allTasks, subtasks, setTasks, updateTasksBatch } = useStore();
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    const columns: { id: TaskStatus; title: string }[] = [
        { id: 'todo', title: 'To Do' },
        { id: 'in_progress', title: 'In Progress' },
        { id: 'complete', title: 'Complete' }
    ];

    // Derived state: sorted tasks per column
    const tasksByStatus = useMemo(() => {
        const acc: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], complete: [] };
        // Sort by order
        const sorted = [...allTasks].sort((a, b) => a.order - b.order);
        sorted.forEach(t => {
            if (acc[t.status]) acc[t.status].push(t);
        });
        return acc;
    }, [allTasks]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const onDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const task = allTasks.find(t => t.id === active.id);
        if (task) setActiveTask(task);
    };

    const onDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;
        const activeId = active.id;
        const overId = over.id;
        if (activeId === overId) return;

        // Only handle cross-column status changes here to ensure drop target is correct column
        const isActiveTask = active.data.current?.type === "Task";
        const activeTask = allTasks.find(t => t.id === activeId);

        if (!isActiveTask || !activeTask) return;

        const isOverColumn = over.data.current?.type === "Column";
        const isOverTask = over.data.current?.type === "Task";

        let newStatus: TaskStatus | undefined;

        if (isOverColumn) {
            newStatus = overId as TaskStatus;
        } else if (isOverTask) {
            const overTask = allTasks.find(t => t.id === overId);
            if (overTask) newStatus = overTask.status;
        }

        if (newStatus && newStatus !== activeTask.status) {
            // Update status immediately for visual feedback
            const newTasks = allTasks.map(t =>
                t.id === activeId ? { ...t, status: newStatus! } : t
            );
            setTasks(newTasks);
        }
    };

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;
        const activeTask = allTasks.find(t => t.id === activeId);
        if (!activeTask) return;

        // Calculate final status and order
        // We basically need to look at the "current" state of the column we dropped into
        // context: we already updated status in dragOver. So now we just reorder in the column.

        const currentStatus = activeTask.status;
        const tasksInColumn = tasksByStatus[currentStatus];

        const oldIndex = tasksInColumn.findIndex(t => t.id === activeId);
        const newIndex = over.data.current?.type === "Column"
            ? tasksInColumn.length - 1 // dropped on column -> end
            : tasksInColumn.findIndex(t => t.id === overId);

        if (oldIndex !== newIndex) {
            const reordered = arrayMove(tasksInColumn, oldIndex, newIndex);

            // Updates for DB: Normalize orders
            // We probably only need to update the moved item, but spacing might get tight.
            // Robust way: re-space all in this column.
            const header = 10000;
            const updates = reordered.map((t, i) => ({
                id: t.id,
                status: t.status,
                order: (i + 1) * header
            })); // Partial<Task>

            await updateTasksBatch(updates as Task[]);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
        >
            <div className="flex-1 overflow-x-auto overflow-y-hidden flex h-full items-start px-4 gap-4 scrollbar-thin">
                {columns.map(col => (
                    <KanbanColumn
                        key={col.id}
                        id={col.id}
                        title={col.title}
                        tasks={tasksByStatus[col.id]}
                        subtasksMap={subtasks}
                        onTaskClick={onTaskClick}
                    />
                ))}
            </div>
            {typeof document !== 'undefined' && createPortal(
                <DragOverlay>
                    {activeTask && (
                        <TaskCard task={activeTask} subtasks={subtasks[activeTask.id!] || []} onClick={() => { }} />
                    )}
                </DragOverlay>,
                document.body
            )}
        </DndContext>
    );
}
