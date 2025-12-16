"use client";
import React from "react";
import { useStore } from "@/store/useStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isBefore, isToday, isFuture, startOfToday, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { CheckCircle2, Calendar } from "lucide-react";

export function ToDoList() {
    const { tasks, setActiveTask, activeTaskId, subtasks } = useStore();

    const relevantTasks = tasks.filter(t => t.status !== 'complete');
    const today = startOfToday();

    const grouped = {
        Overdue: [] as typeof tasks,
        Today: [] as typeof tasks,
        Upcoming: [] as typeof tasks,
        NoDate: [] as typeof tasks
    };

    relevantTasks.forEach(t => {
        if (!t.dueDate) {
            grouped.NoDate.push(t);
            return;
        }
        const d = parseISO(t.dueDate);
        // We compare just date part ideally, but parseISO returns Date object.
        // isBefore(d, today) means strictly before 00:00 today -> Overdue.
        if (isBefore(d, today)) {
            grouped.Overdue.push(t);
        } else if (isToday(d)) {
            grouped.Today.push(t);
        } else {
            grouped.Upcoming.push(t);
        }
    });

    // Sort logic: High priority first, then order?
    const sortFn = (a: typeof tasks[0], b: typeof tasks[0]) => {
        const pMap = { high: 3, medium: 2, low: 1 };
        const pa = pMap[a.priority || 'medium'] || 2;
        const pb = pMap[b.priority || 'medium'] || 2;
        if (pa !== pb) return pb - pa;
        return (a.order || 0) - (b.order || 0);
    };

    Object.values(grouped).forEach(list => list.sort(sortFn));

    const renderTask = (t: typeof tasks[0]) => {
        const subs = subtasks[t.id!] || [];
        const completedSubs = subs.filter(s => s.isDone).length;

        return (
            <div
                key={t.id}
                className={cn(
                    "p-2 rounded-md border border-transparent hover:bg-mute/50 cursor-pointer flex items-start gap-2 text-sm transition-colors",
                    activeTaskId === t.id ? "bg-secondary border-border" : "hover:bg-secondary/50"
                )}
                onClick={() => setActiveTask(t.id!)}
            >
                <div className={cn("mt-1 w-2 h-2 rounded-full shrink-0",
                    t.priority === 'high' ? 'bg-red-500' :
                        t.priority === 'low' ? 'bg-blue-500' : 'bg-yellow-500'
                )} />
                <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{t.title}</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        {t.dueDate && (
                            <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(t.dueDate).toLocaleDateString()}
                            </span>
                        )}
                        {subs.length > 0 && (
                            <span className="flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                {completedSubs}/{subs.length}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="h-full overflow-y-auto p-2 space-y-4">
            {grouped.Overdue.length > 0 && (
                <div className="space-y-1">
                    <div className="text-xs font-semibold text-destructive px-2">Overdue</div>
                    {grouped.Overdue.map(renderTask)}
                </div>
            )}

            {grouped.Today.length > 0 && (
                <div className="space-y-1">
                    <div className="text-xs font-semibold text-green-600 px-2">Today</div>
                    {grouped.Today.map(renderTask)}
                </div>
            )}

            {grouped.Upcoming.length > 0 && (
                <div className="space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground px-2">Upcoming</div>
                    {grouped.Upcoming.map(renderTask)}
                </div>
            )}

            {grouped.NoDate.length > 0 && (
                <div className="space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground px-2">No Date</div>
                    {grouped.NoDate.map(renderTask)}
                </div>
            )}

            {relevantTasks.length === 0 && (
                <div className="p-4 text-center text-muted-foreground text-xs">
                    No active tasks. Good job!
                </div>
            )}
        </div>
    );
}
