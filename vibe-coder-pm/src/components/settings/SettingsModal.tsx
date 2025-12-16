"use client";
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/store/useStore";
import { db } from "@/lib/db";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";

export function SettingsModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
    const { settings, updateSettings } = useStore();
    const { setTheme, theme } = useTheme();

    const handleExport = async () => {
        const data = {
            projects: await db.projects.toArray(),
            tasks: await db.tasks.toArray(),
            subtasks: await db.subtasks.toArray(),
            notes: await db.notes.toArray(),
            settings: await db.settings.toArray()
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vibe-coder-pm-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const text = await file.text();
        try {
            const data = JSON.parse(text);
            if (confirm("This will overwrite existing data. Continue?")) {
                await db.transaction('rw', [db.projects, db.tasks, db.subtasks, db.notes, db.settings], async () => {
                    await db.projects.clear(); await db.projects.bulkAdd(data.projects || []);
                    await db.tasks.clear(); await db.tasks.bulkAdd(data.tasks || []);
                    await db.subtasks.clear(); await db.subtasks.bulkAdd(data.subtasks || []);
                    await db.notes.clear(); await db.notes.bulkAdd(data.notes || []);
                    await db.settings.clear(); await db.settings.bulkAdd(data.settings || []);
                });
                alert("Import successful. Please refresh.");
                window.location.reload();
            }
        } catch (err) {
            alert("Invalid file");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl h-[600px] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <Tabs defaultValue="appearance" className="flex-1 flex flex-col">
                    <TabsList>
                        <TabsTrigger value="account">Account</TabsTrigger>
                        <TabsTrigger value="appearance">Appearance</TabsTrigger>
                        <TabsTrigger value="api">API</TabsTrigger>
                        <TabsTrigger value="data">Data</TabsTrigger>
                        <TabsTrigger value="about">About</TabsTrigger>
                    </TabsList>

                    <div className="flex-1 py-4">
                        <TabsContent value="account">
                            <div className="p-4 space-y-4 text-center">
                                <h3 className="text-lg font-medium">Local Only</h3>
                                <p className="text-sm text-muted-foreground">Your data is stored locally in your browser.</p>
                                <Button disabled>Supabase Sync (Coming Soon)</Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="appearance">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label>Theme</Label>
                                    <div className="flex gap-2">
                                        <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')} size="sm">Light</Button>
                                        <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')} size="sm">Dark</Button>
                                        <Button variant={theme === 'system' ? 'default' : 'outline'} onClick={() => setTheme('system')} size="sm">System</Button>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="api">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>OpenRouter API Key (Optional)</Label>
                                    <Input
                                        type="password"
                                        value={settings.openRouterKey || ''}
                                        onChange={(e) => updateSettings({ openRouterKey: e.target.value })}
                                        placeholder="sk-or-..."
                                    />
                                    <p className="text-xs text-muted-foreground">For future AI features.</p>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="data">
                            <div className="space-y-4">
                                <div className="p-4 border rounded-md space-y-2">
                                    <h4 className="font-medium">Export Data</h4>
                                    <p className="text-sm text-muted-foreground">Download a JSON backup of all your data.</p>
                                    <Button onClick={handleExport}>Export JSON</Button>
                                </div>

                                <div className="p-4 border rounded-md space-y-2">
                                    <h4 className="font-medium">Import Data</h4>
                                    <p className="text-sm text-muted-foreground">Restore from a JSON backup. Warning: Overwrites current data.</p>
                                    <Input type="file" accept=".json" onChange={handleImport} />
                                </div>

                                <div className="p-4 border border-destructive/50 rounded-md space-y-2">
                                    <h4 className="font-medium text-destructive">Danger Zone</h4>
                                    <Button variant="destructive" onClick={async () => {
                                        if (confirm("DELETE EVERYTHING? This cannot be undone.")) {
                                            await db.delete();
                                            window.location.reload();
                                        }
                                    }}>Reset All Data</Button>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="about">
                            <div className="text-center space-y-2 mt-8">
                                <h3 className="font-bold text-xl">Vibe Coder PM</h3>
                                <p className="text-muted-foreground">Version 0.1.0-MVP</p>
                                <p className="text-xs text-muted-foreground">Built with Next.js + Tailwind + Zustand + Dexie</p>
                            </div>
                        </TabsContent>
                    </div>
                </Tabs>

                <div className="flex justify-end p-2 border-t mt-auto">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
