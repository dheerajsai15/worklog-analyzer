"use client";

import { useState } from "react";
import { format, startOfYear, endOfYear } from "date-fns";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Sparkles,
  Plus,
  X,
  Loader2,
  Copy,
  Download,
  Save,
  CalendarIcon,
} from "lucide-react";

interface ReviewResult {
  goal: string;
  score: number;
  summary: string;
  evidence: Array<{
    date: string;
    excerpt: string;
  }>;
}

interface GeneratedReview {
  results: ReviewResult[];
  overallSummary: string;
  parseError?: boolean;
}

export default function ReviewPage() {
  const today = new Date();
  const [startDate, setStartDate] = useState<Date>(startOfYear(today));
  const [endDate, setEndDate] = useState<Date>(endOfYear(today));
  const [criteria, setCriteria] = useState<string[]>([]);
  const [newCriterion, setNewCriterion] = useState("");
  const [provider, setProvider] = useState<string>("openai");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [results, setResults] = useState<GeneratedReview | null>(null);
  const [logsAnalyzed, setLogsAnalyzed] = useState(0);

  // Calendar popover states
  const [startCalendarOpen, setStartCalendarOpen] = useState(false);
  const [endCalendarOpen, setEndCalendarOpen] = useState(false);

  function addCriterion() {
    if (newCriterion.trim() && !criteria.includes(newCriterion.trim())) {
      setCriteria([...criteria, newCriterion.trim()]);
      setNewCriterion("");
    }
  }

  function removeCriterion(index: number) {
    setCriteria(criteria.filter((_, i) => i !== index));
  }

  async function generateReview() {
    if (criteria.length === 0) {
      toast.error("Please add at least one evaluation criterion");
      return;
    }

    setIsGenerating(true);
    setResults(null);

    try {
      const res = await fetch("/api/reviews/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: format(startDate, "yyyy-MM-dd"),
          endDate: format(endDate, "yyyy-MM-dd"),
          criteria,
          provider,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate review");
      }

      setResults(data.data);
      setLogsAnalyzed(data.logsAnalyzed);
      toast.success(`Review generated from ${data.logsAnalyzed} work logs`);
    } catch (error) {
      console.error("Failed to generate review:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to generate review"
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function saveReview() {
    if (!results) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Review ${format(startDate, "MMM yyyy")} - ${format(endDate, "MMM yyyy")}`,
          startDate: format(startDate, "yyyy-MM-dd"),
          endDate: format(endDate, "yyyy-MM-dd"),
          criteria,
          results,
          provider,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      toast.success("Review saved to history");
    } catch (error) {
      console.error("Failed to save review:", error);
      toast.error("Failed to save review");
    } finally {
      setIsSaving(false);
    }
  }

  function copyToClipboard() {
    if (!results) return;

    const text = formatResultsAsText();
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  function downloadAsMarkdown() {
    if (!results) return;

    const text = formatResultsAsText();
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `review-${format(startDate, "yyyy-MM-dd")}-to-${format(endDate, "yyyy-MM-dd")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as Markdown");
  }

  function formatResultsAsText(): string {
    if (!results) return "";

    let text = `# Performance Review Summary\n`;
    text += `**Period:** ${format(startDate, "MMMM d, yyyy")} - ${format(endDate, "MMMM d, yyyy")}\n`;
    text += `**Work Logs Analyzed:** ${logsAnalyzed}\n\n`;

    text += `## Overall Summary\n${results.overallSummary}\n\n`;

    text += `## Goals & Evidence\n\n`;
    results.results.forEach((result, i) => {
      text += `### ${i + 1}. ${result.goal}\n`;
      text += `**Relevance Score:** ${result.score}/5\n\n`;
      text += `${result.summary}\n\n`;
      if (result.evidence && result.evidence.length > 0) {
        text += `**Evidence:**\n`;
        result.evidence.forEach((e) => {
          text += `- *${e.date}*: "${e.excerpt}"\n`;
        });
      }
      text += `\n`;
    });

    return text;
  }

  function getScoreColor(score: number): string {
    if (score >= 4) return "bg-green-500";
    if (score >= 3) return "bg-yellow-500";
    return "bg-red-500";
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Generate Review
        </h1>
        <p className="text-muted-foreground mt-1 transition-colors duration-200">
          Analyze your work logs and generate a summary for your performance
          review
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* Configuration Panel */}
        <div className="space-y-4">
          <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
            <CardHeader>
              <CardTitle>Date Range</CardTitle>
              <CardDescription>
                Select the period to analyze
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Dialog open={startCalendarOpen} onOpenChange={setStartCalendarOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(startDate, "PPP")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        if (date) setStartDate(date);
                        setStartCalendarOpen(false);
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Dialog open={endCalendarOpen} onOpenChange={setEndCalendarOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(endDate, "PPP")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => {
                        if (date) setEndDate(date);
                        setEndCalendarOpen(false);
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
            <CardHeader>
              <CardTitle>Evaluation Criteria</CardTitle>
              <CardDescription>
                Add the goals or competencies to evaluate against
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Technical leadership"
                  value={newCriterion}
                  onChange={(e) => setNewCriterion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addCriterion()}
                />
                <Button onClick={addCriterion} size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {criteria.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {criteria.map((c, i) => (
                    <Badge key={i} variant="secondary" className="gap-1 transition-all duration-200 hover:scale-105 hover:shadow-md">
                      {c}
                      <button
                        onClick={() => removeCriterion(i)}
                        className="ml-1 hover:text-destructive transition-colors duration-200"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              {criteria.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No criteria added yet. Add evaluation criteria to analyze your
                  work against.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
            <CardHeader>
              <CardTitle>LLM Provider</CardTitle>
              <CardDescription>
                Select which AI model to use
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI (GPT-4o)</SelectItem>
                  <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                  <SelectItem value="ollama">Ollama (Local)</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Button
            onClick={generateReview}
            disabled={isGenerating || criteria.length === 0}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Review
          </Button>
        </div>

        {/* Results Panel */}
        <Card className="animate-scale-in" style={{ animationDelay: "0.4s" }}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Review Results</CardTitle>
                <CardDescription>
                  {results
                    ? `Analyzed ${logsAnalyzed} work logs`
                    : "Configure and generate to see results"}
                </CardDescription>
              </div>
              {results && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={copyToClipboard}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadAsMarkdown}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                  <Button size="sm" onClick={saveReview} disabled={isSaving}>
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">
                  Analyzing your work logs...
                </p>
              </div>
            ) : results ? (
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-6">
                  {/* Overall Summary */}
                  <div className="p-4 bg-muted rounded-lg transition-all duration-300 hover:bg-muted/80 border border-border/50">
                    <h3 className="font-semibold mb-2">Overall Summary</h3>
                    <p className="text-sm">{results.overallSummary}</p>
                  </div>

                  <Separator />

                  {/* Individual Results */}
                  {results.results.map((result, i) => (
                    <div key={i} className="space-y-3 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-semibold">{result.goal}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Score:
                          </span>
                          <div
                            className={`px-2 py-1 rounded text-white text-sm font-medium transition-all duration-200 hover:scale-105 ${getScoreColor(result.score)}`}
                          >
                            {result.score}/5
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {result.summary}
                      </p>
                      {result.evidence && result.evidence.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Evidence:</h4>
                          {result.evidence.map((e, j) => (
                            <div
                              key={j}
                              className="text-sm pl-4 border-l-2 border-muted"
                            >
                              <span className="text-muted-foreground">
                                {e.date}:
                              </span>{" "}
                              &ldquo;{e.excerpt}&rdquo;
                            </div>
                          ))}
                        </div>
                      )}
                      {i < results.results.length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-center">
                <Sparkles className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Add evaluation criteria and click &quot;Generate Review&quot; to
                  analyze your work logs
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
