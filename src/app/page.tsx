"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { CalendarDays, Save, Loader2 } from "lucide-react";

interface WorkLog {
  id: string;
  date: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [stats, setStats] = useState({ totalLogs: 0, thisMonth: 0 });

  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  useEffect(() => {
    fetchTodayLog();
    fetchStats();
  }, []);

  async function fetchTodayLog() {
    try {
      const res = await fetch(`/api/logs?date=${todayStr}`);
      const logs: WorkLog[] = await res.json();
      if (logs.length > 0) {
        setContent(logs[0].content);
        setLastSaved(new Date(logs[0].updatedAt));
      }
    } catch (error) {
      console.error("Failed to fetch today's log:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchStats() {
    try {
      // Get total logs
      const allRes = await fetch("/api/logs");
      const allLogs: WorkLog[] = await allRes.json();

      // Get this month's logs
      const startOfMonth = format(
        new Date(today.getFullYear(), today.getMonth(), 1),
        "yyyy-MM-dd"
      );
      const endOfMonth = format(
        new Date(today.getFullYear(), today.getMonth() + 1, 0),
        "yyyy-MM-dd"
      );
      const monthRes = await fetch(
        `/api/logs?startDate=${startOfMonth}&endDate=${endOfMonth}`
      );
      const monthLogs: WorkLog[] = await monthRes.json();

      setStats({
        totalLogs: allLogs.length,
        thisMonth: monthLogs.length,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  }

  async function handleSave() {
    if (!content.trim()) {
      toast.error("Please enter some content before saving");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: todayStr, content }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setLastSaved(new Date());
      toast.success("Work log saved successfully");
      fetchStats();
    } catch (error) {
      console.error("Failed to save log:", error);
      toast.error("Failed to save work log");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Today&apos;s Work Log
        </h1>
        <p className="text-muted-foreground mt-1 transition-colors duration-200">
          {format(today, "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:scale-110" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold transition-all duration-300">{stats.totalLogs}</div>
            <p className="text-xs text-muted-foreground">
              Work logs recorded
            </p>
          </CardContent>
        </Card>
        <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:scale-110" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold transition-all duration-300">{stats.thisMonth}</div>
            <p className="text-xs text-muted-foreground">
              Entries in {format(today, "MMMM")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
        <CardHeader>
          <CardTitle>What did you work on today?</CardTitle>
          <CardDescription>
            Record your tasks, achievements, meetings, and any notable work.
            This will help generate your year-end review summary.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <Textarea
                placeholder="- Completed feature X for project Y&#10;- Had 1:1 with manager to discuss Q1 goals&#10;- Reviewed PRs for team members&#10;- Fixed bug in authentication flow"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[300px] resize-y font-mono text-sm transition-all duration-200 focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground transition-colors duration-200">
                  {lastSaved
                    ? `Last saved: ${format(lastSaved, "h:mm a")}`
                    : "Not saved yet"}
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
