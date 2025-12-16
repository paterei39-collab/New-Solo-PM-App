"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { PanelLeft, PanelRight, Settings, Moon, Sun } from "lucide-react";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { useTheme } from "next-themes";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { cn } from "@/lib/utils";

export function MainLayout() {
    const { init, settings, togglePanel, setActiveTask, activeTaskId, isLoading, createTask } = useStore();
    const [showSettings, setShowSettings] = useState(false);
    const { setTheme, theme } = useTheme();

    useEffect(() => {
        init();
    }, [init]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
                e.preventDefault();
                togglePanel('left');
            }
            if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
                e.preventDefault();
                togglePanel('right');
            }
            if (e.key === 'Escape') {
                setShowSettings(false);
            }
            // N for new task
            if (e.key === 'n' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).nodeName)) {
                e.preventDefault();
                createTask({}); // Creates default task
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePanel, createTask]);

    if (isLoading) return <div className="h-screen w-screen flex items-center justify-center bg-background text-foreground">Loading Vibe Coder PM...</div>;

    return (
        <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden font-sans selection:bg-primary/20">
            <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-background/80 backdrop-blur-sm shrink-0 z-20">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => togglePanel('left')} className={cn("h-8 w-8", !settings.panelState.leftOpen && "opacity-50")}>
                        <PanelLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold text-sm tracking-tight">Vibe Coder PM</span>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} className="h-8 w-8">
                        <Settings className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="h-8 w-8">
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => togglePanel('right')} className={cn("h-8 w-8", !settings.panelState.rightOpen && "opacity-50")}>
                        <PanelRight className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden relative">
                <LeftPanel />

                <main className="flex-1 overflow-hidden relative flex flex-col min-w-0 bg-muted/20 dark:bg-muted/5 transition-colors">
                    <div className="flex-1 p-4 overflow-hidden relative">
                        {/* Background Pattern or Glow? User said "no AI-looking gradients". Clean. */}
                        <KanbanBoard onTaskClick={(t) => setActiveTask(t.id!)} />
                    </div>
                </main>

                <RightPanel taskId={activeTaskId} onClose={() => togglePanel('right')} />
            </div>

            {showSettings && <SettingsModal open={showSettings} onOpenChange={setShowSettings} />}
        </div>
    );
}
