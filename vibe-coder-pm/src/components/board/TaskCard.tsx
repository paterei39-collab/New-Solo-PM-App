"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task, Subtask } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
    task: Task;
    subtasks: Subtask[];
    onClick: () => void;
}

export function TaskCard({ task, subtasks, onClick }: TaskCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: task.id!,
        data: {
            type: "Task",
            task,
        },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
    };

    const completedSubtasks = subtasks.filter(s => s.isDone).length;
    const totalSubtasks = subtasks.length;

    const priorityColor = {
        low: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
        high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="touch-none mb-3">
            <Card
                className={cn(
                    "cursor-pointer hover:shadow-md transition-shadow relative overflow-hidden group",
                    isDragging ? "opacity-50 ring-2 ring-primary" : "opacity-100",
                    task.status === 'complete' && "opacity-75 bg-muted/50"
                )}
                onClick={onClick}
            >
                <CardContent className="p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                        <span className={cn("text-sm font-medium leading-tight line-clamp-2", task.status === 'complete' && "line-through text-muted-foreground")}>
                            {task.title}
                        </span>
                        {task.priority && task.priority !== 'medium' && (
                            <div className={cn("w-2 h-2 rounded-full shrink-0",
                                task.priority === 'high' ? 'bg-red-500' : 'bg-blue-500'
                            )} title={task.priority} />
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {task.dueDate && (
                            <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                            </div>
                        )}

                        {totalSubtasks > 0 && (
                            <div className={cn("flex items-center gap-1", completedSubtasks === totalSubtasks ? "text-green-600 dark:text-green-400" : "")}>
                                <CheckCircle2 className="h-3 w-3" />
                                <span>{completedSubtasks}/{totalSubtasks}</span>
                            </div>
                        )}
                    </div>

                    {task.tags && task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                            {task.tags.map(tag => (
                                <span key={tag} className="px-1.5 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px]">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
