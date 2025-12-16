"use client";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Task, Subtask } from "@/types";
import { TaskCard } from "./TaskCard";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface KanbanColumnProps {
    id: string; // 'todo' | 'in_progress' | 'complete'
    title: string;
    tasks: Task[];
    subtasksMap: Record<string, Subtask[]>;
    onTaskClick: (task: Task) => void;
}

export function KanbanColumn({ id, title, tasks, subtasksMap, onTaskClick }: KanbanColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
        data: {
            type: "Column",
            columnId: id
        }
    });

    const taskIds = tasks.map(t => t.id!);

    return (
        <div className="flex-1 flex flex-col h-full min-w-[280px] max-w-sm first:ml-0 mx-2 glass rounded-xl border-none shadow-sm bg-opacity-50 dark:bg-opacity-20">
            <div className="p-4 pb-2 flex items-center justify-between sticky top-0 z-10">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-foreground/80 flex items-center gap-2">
                    {title}
                    <span className="bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full font-normal">
                        {tasks.length}
                    </span>
                </h3>
            </div>

            <div
                ref={setNodeRef}
                className={cn(
                    "flex-1 p-3 transition-colors rounded-b-xl",
                    isOver && "bg-secondary/50"
                )}
            >
                <ScrollArea className="h-full pr-3">
                    <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
                        <div className="min-h-[100px] flex flex-col">
                            {tasks.map(task => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    subtasks={subtasksMap[task.id!] || []}
                                    onClick={() => onTaskClick(task)}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </ScrollArea>
            </div>
        </div>
    );
}
