"use client";
import { useStore } from "@/store/useStore";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

export function ProjectNotes() {
    const { projectNote, saveNote, activeProjectId } = useStore();
    const [content, setContent] = useState("");
    const [status, setStatus] = useState("Saved");

    useEffect(() => {
        if (projectNote) setContent(projectNote.content);
    }, [projectNote?.id, projectNote?.projectId]); // Updates when note/project changes

    useEffect(() => {
        const timer = setTimeout(() => {
            if (projectNote && content !== projectNote.content) {
                setStatus("Saving...");
                saveNote(content).then(() => setStatus("Saved"));
            }
        }, 1000);
        return () => clearTimeout(timer);
    }, [content, saveNote, projectNote]);

    if (!activeProjectId) return <div className="p-4 text-muted-foreground text-sm">Select a project...</div>;

    return (
        <div className="flex flex-col h-full bg-background/50">
            <div className="p-2 border-b border-border flex justify-between items-center text-xs text-muted-foreground bg-muted/20">
                <span>Markdown Supported</span>
                <span>{status}</span>
            </div>
            <Textarea
                className="flex-1 resize-none border-none focus-visible:ring-0 p-4 text-sm font-mono bg-transparent"
                placeholder="# Project Notes..."
                value={content}
                onChange={(e) => {
                    setContent(e.target.value);
                    setStatus("Unsaved");
                }}
            />
        </div>
    );
}
