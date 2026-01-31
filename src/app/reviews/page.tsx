"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Trash2, Eye, Copy, Download, History } from "lucide-react";

interface ReviewResult {
  goal: string;
  score: number;
  summary: string;
  evidence: Array<{
    date: string;
    excerpt: string;
  }>;
}

interface GeneratedReviewData {
  results: ReviewResult[];
  overallSummary: string;
}

interface SavedReview {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  criteria: string[];
  results: GeneratedReviewData;
  provider: string;
  generatedAt: string;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<SavedReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState<SavedReview | null>(
    null
  );
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      const res = await fetch("/api/reviews");
      const data = await res.json();
      setReviews(data);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!selectedReview) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/reviews/${selectedReview.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete");

      toast.success("Review deleted");
      setDeleteDialogOpen(false);
      setSelectedReview(null);
      fetchReviews();
    } catch (error) {
      console.error("Failed to delete:", error);
      toast.error("Failed to delete review");
    } finally {
      setIsDeleting(false);
    }
  }

  function copyToClipboard(review: SavedReview) {
    const text = formatReviewAsText(review);
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  function downloadAsMarkdown(review: SavedReview) {
    const text = formatReviewAsText(review);
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${review.title.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded as Markdown");
  }

  function formatReviewAsText(review: SavedReview): string {
    const results = review.results;
    let text = `# ${review.title}\n`;
    text += `**Period:** ${format(new Date(review.startDate), "MMMM d, yyyy")} - ${format(new Date(review.endDate), "MMMM d, yyyy")}\n`;
    text += `**Generated:** ${format(new Date(review.generatedAt), "MMMM d, yyyy 'at' h:mm a")}\n`;
    text += `**Provider:** ${review.provider}\n\n`;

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

  function getProviderLabel(provider: string): string {
    switch (provider) {
      case "openai":
        return "GPT-4o";
      case "anthropic":
        return "Claude";
      case "ollama":
        return "Ollama";
      default:
        return provider;
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Review History
        </h1>
        <p className="text-muted-foreground mt-1 transition-colors duration-200">
          View and compare your past generated reviews
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-48 text-center">
            <History className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              No reviews saved yet. Generate a review and save it to see it
              here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, index) => (
            <Card key={review.id} className="flex flex-col animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{review.title}</CardTitle>
                    <CardDescription>
                      {format(new Date(review.generatedAt), "MMM d, yyyy")}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {getProviderLabel(review.provider)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="text-sm text-muted-foreground">
                  <p>
                    {format(new Date(review.startDate), "MMM d")} -{" "}
                    {format(new Date(review.endDate), "MMM d, yyyy")}
                  </p>
                  <p>{review.criteria.length} evaluation criteria</p>
                </div>

                {/* Score preview */}
                <div className="flex flex-wrap gap-1">
                  {review.results.results.slice(0, 3).map((r, i) => (
                    <div
                      key={i}
                      className={`px-2 py-0.5 rounded text-white text-xs ${getScoreColor(r.score)}`}
                    >
                      {r.score}/5
                    </div>
                  ))}
                  {review.results.results.length > 3 && (
                    <span className="text-xs text-muted-foreground">
                      +{review.results.results.length - 3} more
                    </span>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedReview(review);
                      setViewDialogOpen(true);
                    }}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(review)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadAsMarkdown(review)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedReview(review);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          {selectedReview && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedReview.title}</DialogTitle>
                <DialogDescription>
                  {format(new Date(selectedReview.startDate), "MMMM d, yyyy")} -{" "}
                  {format(new Date(selectedReview.endDate), "MMMM d, yyyy")} |
                  Generated with {getProviderLabel(selectedReview.provider)}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="h-[60vh] pr-4">
                <div className="space-y-6">
                  {/* Overall Summary */}
                  <div className="p-4 bg-muted rounded-lg transition-all duration-300 hover:bg-muted/80 border border-border/50">
                    <h3 className="font-semibold mb-2">Overall Summary</h3>
                    <p className="text-sm">
                      {selectedReview.results.overallSummary}
                    </p>
                  </div>

                  <Separator />

                  {/* Criteria */}
                  <div>
                    <h3 className="font-semibold mb-2">Evaluation Criteria</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedReview.criteria.map((c, i) => (
                        <Badge key={i} variant="secondary">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Individual Results */}
                  {selectedReview.results.results.map((result, i) => (
                    <div key={i} className="space-y-3 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-semibold">{result.goal}</h3>
                        <div
                          className={`px-2 py-1 rounded text-white text-sm font-medium ${getScoreColor(result.score)}`}
                        >
                          {result.score}/5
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
                      {i < selectedReview.results.results.length - 1 && (
                        <Separator />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Review</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedReview?.title}&quot;? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
