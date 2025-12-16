"use client";
import React, { useState } from "react";
import { useStore } from "@/store/useStore";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, GripVertical, Plus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function TaskDetails({ taskId }: { taskId: string | null }) {
    const {
        tasks, subtasks, updateTask, deleteTask, createSubtask, toggleSubtask, deleteSubtask
    } = useStore();

    const task = tasks.find(t => t.id === taskId);
    const taskSubtasks = taskId ? (subtasks[taskId] || []) : [];

    const [newSubtask, setNewSubtask] = useState("");

    if (!taskId || !task) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground p-4 text-center">
                <div className="space-y-2">
                    <p>Select a task to view details</p>
                </div>
            </div>
        );
    }

    return (
        <ScrollArea className="h-full">
            <div className="p-4 space-y-6">
                {/* Title */}
                <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Title</Label>
                    <Input
                        value={task.title}
                        onChange={(e) => updateTask(taskId, { title: e.target.value })}
                        className="font-semibold text-lg border-transparent px-0 hover:border-input focus:border-input transition-colors h-auto py-1"
                    />
                </div>

                {/* Status & Priority */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Status</Label>
                        <Select value={task.status} onValueChange={(v: any) => updateTask(taskId, { status: v })}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todo">To Do</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="complete">Complete</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Priority</Label>
                        <Select value={task.priority || 'medium'} onValueChange={(v: any) => updateTask(taskId, { priority: v })}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Due Date */}
                <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Due Date</Label>
                    <Input
                        type="date"
                        value={task.dueDate ? task.dueDate.split('T')[0] : ''}
                        onChange={(e) => updateTask(taskId, { dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                    />
                </div>

                <Separator />

                {/* Description */}
                <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Description (Markdown)</Label>
                    <Textarea
                        value={task.description}
                        onChange={(e) => updateTask(taskId, { description: e.target.value })}
                        className="min-h-[100px] font-mono text-sm"
                        placeholder="Add description..."
                    />
                </div>

                <Separator />

                {/* Subtasks */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">Subtasks</Label>
                        <span className="text-xs text-muted-foreground">
                            {taskSubtasks.filter(s => s.isDone).length}/{taskSubtasks.length}
                        </span>
                    </div>

                    <div className="space-y-2">
                        {taskSubtasks.map(sub => (
                            <div key={sub.id} className="flex items-center gap-2 group">
                                <GripVertical className="h-4 w-4 text-muted-foreground/30 cursor-grab opacity-0 group-hover:opacity-100" />
                                <Checkbox
                                    checked={sub.isDone}
                                    onCheckedChange={(c) => sub.id && toggleSubtask(sub.id, c === true)}
                                />
                                <div className="flex-1 truncate text-sm">
                                    {sub.title}
                                </div>
                                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => sub.id && deleteSubtask(sub.id, taskId)}>
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                            </div>
                        ))}

                        <div className="flex items-center gap-2 mt-2">
                            <Plus className="h-4 w-4 text-muted-foreground" />
                            <Input
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && newSubtask.trim()) {
                                        createSubtask(taskId, newSubtask);
                                        setNewSubtask("");
                                    }
                                }}
                                placeholder="Add subtask..."
                                className="h-8 flex-1"
                            />
                        </div>
                    </div>
                </div>

                <Separator />

                <Button variant="destructive" size="sm" className="w-full" onClick={() => {
                    if (confirm("Delete task?")) deleteTask(taskId);
                }}>
                    Delete Task
                </Button>
            </div>
        </ScrollArea>
    );
}
