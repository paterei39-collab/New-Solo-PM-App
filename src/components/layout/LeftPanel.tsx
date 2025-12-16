"use client";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Search, Folder, Trash2, Filter } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function LeftPanel() {
    const { projects, activeProjectId, setActiveProject, createProject, deleteProject, settings } = useStore();
    const [newProjectName, setNewProjectName] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    // If hidden, MainLayout handles the column width usually, but we can also just return null here if we want unmounting.
    // Or we apply a transform. The spec says "hideable".
    if (!settings.panelState.leftOpen) return null;

    return (
        <div className="w-64 border-r border-border bg-sidebar h-full flex flex-col transition-all duration-300 ease-in-out">
            {/* Header */}
            <div className="p-4 border-b border-border">
                <h2 className="text-lg font-bold tracking-tight mb-4 flex items-center gap-2 text-primary">
                    Vibe Coder PM
                </h2>
                {/* Global Search */}
                <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search..." className="pl-8 h-9" />
                </div>
            </div>

            {/* Projects */}
            <div className="flex-1 overflow-hidden flex flex-col py-2">
                <div className="px-4 py-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Projects</span>
                    <Button variant="ghost" size="icon" onClick={() => setIsCreating(true)} className="h-6 w-6">
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>

                {isCreating && (
                    <div className="px-4 pb-2">
                        <Input
                            autoFocus
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && newProjectName.trim()) {
                                    createProject(newProjectName);
                                    setNewProjectName("");
                                    setIsCreating(false);
                                } else if (e.key === 'Escape') {
                                    setIsCreating(false);
                                }
                            }}
                            onBlur={() => setIsCreating(false)}
                            placeholder="Project Name..."
                            className="h-8"
                        />
                    </div>
                )}

                <ScrollArea className="flex-1">
                    <div className="px-2 space-y-1">
                        {projects.map(p => (
                            <div key={p.id} className="group relative">
                                <Button
                                    variant={activeProjectId === p.id ? "secondary" : "ghost"}
                                    className={cn("justify-start w-full text-sm font-normal pr-8", activeProjectId === p.id && "bg-secondary font-medium")}
                                    onClick={() => p.id && setActiveProject(p.id)}
                                >
                                    <Folder className="mr-2 h-4 w-4 opacity-70" />
                                    <span className="truncate">{p.name}</span>
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-9 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (p.id && confirm('Delete project?')) deleteProject(p.id);
                                    }}
                                >
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* Filters */}
            <div className="p-4 border-t border-border">
                <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                    <Filter className="h-3 w-3" /> Filters
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer px-2 py-1 rounded hover:bg-muted/50 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-red-400" /> High Priority
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer px-2 py-1 rounded hover:bg-muted/50 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-blue-400" /> In Progress
                    </div>
                </div>
            </div>
        </div>
    );
}
