"use client";

import { useEffect, useState } from "react";
import { format, startOfMonth, endOfMonth, isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Search, Loader2, Save, Trash2 } from "lucide-react";

interface WorkLog {
  id: string;
  date: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export default function HistoryPage() {
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<WorkLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<WorkLog | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [currentMonth]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = logs.filter((log) =>
        log.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredLogs(filtered);
    } else {
      setFilteredLogs(logs);
    }
  }, [searchQuery, logs]);

  async function fetchLogs() {
    setIsLoading(true);
    try {
      const start = format(startOfMonth(currentMonth), "yyyy-MM-dd");
      const end = format(endOfMonth(currentMonth), "yyyy-MM-dd");
      const res = await fetch(`/api/logs?startDate=${start}&endDate=${end}`);
      const data: WorkLog[] = await res.json();
      setLogs(data);
      setFilteredLogs(data);
    } catch (error) {
      console.error("Failed to fetch logs:", error);
      toast.error("Failed to load logs");
    } finally {
      setIsLoading(false);
    }
  }

  function getDatesWithLogs(): Date[] {
    return logs.map((log) => new Date(log.date));
  }

  function handleDateSelect(date: Date | undefined) {
    setSelectedDate(date);
    if (date) {
      const log = logs.find((l) => isSameDay(new Date(l.date), date));
      if (log) {
        setEditingLog(log);
        setEditContent(log.content);
        setEditDialogOpen(true);
      } else {
        // Create new log for this date
        setEditingLog(null);
        setEditContent("");
        setEditDialogOpen(true);
      }
    }
  }

  async function handleSave() {
    if (!selectedDate) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: format(selectedDate, "yyyy-MM-dd"),
          content: editContent,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      toast.success("Work log saved");
      setEditDialogOpen(false);
      fetchLogs();
    } catch (error) {
      console.error("Failed to save:", error);
      toast.error("Failed to save work log");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!editingLog) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/logs/${editingLog.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete");

      toast.success("Work log deleted");
      setEditDialogOpen(false);
      fetchLogs();
    } catch (error) {
      console.error("Failed to delete:", error);
      toast.error("Failed to delete work log");
    } finally {
      setIsDeleting(false);
    }
  }

  const datesWithLogs = getDatesWithLogs();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Work Log History
        </h1>
        <p className="text-muted-foreground mt-1 transition-colors duration-200">
          Browse and edit your past work logs
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
        {/* Calendar */}
        <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
          <CardHeader>
            <CardTitle>Calendar</CardTitle>
            <CardDescription>
              Days with entries are highlighted. Click to view or add.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              modifiers={{
                hasLog: datesWithLogs,
              }}
              modifiersClassNames={{
                hasLog: "bg-primary/20 font-bold rounded-md border",
              }}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* Search and List */}
        <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
          <CardHeader>
            <CardTitle>
              Entries for {format(currentMonth, "MMMM yyyy")}
            </CardTitle>
            <CardDescription>
              {filteredLogs.length} entries found
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-48">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery
                  ? "No logs match your search"
                  : "No logs for this month"}
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {filteredLogs.map((log, index) => (
                    <div
                      key={log.id}
                      className="p-4 border rounded-lg cursor-pointer hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                      onClick={() => handleDateSelect(new Date(log.date))}
                    >
                      <div className="font-medium text-sm">
                        {format(new Date(log.date), "EEEE, MMMM d")}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {log.content}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedDate && format(selectedDate, "EEEE, MMMM d, yyyy")}
            </DialogTitle>
            <DialogDescription>
              {editingLog ? "Edit your work log" : "Add a new work log entry"}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="What did you work on?"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="min-h-[250px] resize-y font-mono text-sm"
          />
          <DialogFooter className="gap-2">
            {editingLog && (
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete
              </Button>
            )}
            <Button onClick={handleSave} disabled={isSaving || !editContent.trim()}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
