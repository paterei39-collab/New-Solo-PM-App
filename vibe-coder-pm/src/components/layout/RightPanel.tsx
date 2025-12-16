"use client";
import React, { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { X, ListTodo, FileText, LayoutList } from "lucide-react";
import { ProjectNotes } from "../right-panel/ProjectNotes";
import { TaskDetails } from "../right-panel/TaskDetails";
import { ToDoList } from "../right-panel/ToDoList";
import { cn } from "@/lib/utils";

export function RightPanel({ taskId, onClose }: { taskId: string | null, onClose: () => void }) {
    const { settings } = useStore();
    const [currentTab, setCurrentTab] = useState("todo");

    useEffect(() => {
        if (taskId) setCurrentTab("details");
    }, [taskId]);

    // Panel visibility
    if (!settings.panelState.rightOpen) return null;

    return (
        <div className="w-80 border-l border-border bg-sidebar h-full flex flex-col transition-all">
            {/* Header / Tabs */}
            <div className="flex items-center justify-between p-2 border-b border-border gap-2">
                <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
                    <TabsList className="w-full justify-start h-9 p-0 bg-transparent gap-1">
                        <TabsTrigger value="todo" className="text-xs h-8 px-2 data-[state=active]:bg-secondary">
                            <ListTodo className="h-3 w-3 mr-1" /> To-Do
                        </TabsTrigger>
                        <TabsTrigger value="notes" className="text-xs h-8 px-2 data-[state=active]:bg-secondary">
                            <FileText className="h-3 w-3 mr-1" /> Notes
                        </TabsTrigger>
                        <TabsTrigger value="details" className="text-xs h-8 px-2 data-[state=active]:bg-secondary">
                            <LayoutList className="h-3 w-3 mr-1" /> Details
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={onClose}>
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
                {currentTab === 'todo' && <ToDoList />}
                {currentTab === 'notes' && <ProjectNotes />}
                {currentTab === 'details' && <TaskDetails taskId={taskId} />}
            </div>
        </div>
    );
}
