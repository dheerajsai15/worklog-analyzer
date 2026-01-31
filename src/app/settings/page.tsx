"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Loader2,
  Download,
  Upload,
  Key,
  Database,
  AlertTriangle,
} from "lucide-react";

export default function SettingsPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    workLogs: { imported: number; skipped: number };
    reviews: { imported: number; skipped: number };
    settings: { imported: number; skipped: number };
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExport() {
    setIsExporting(true);
    try {
      const res = await fetch("/api/export");
      const data = await res.json();

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `worklog-backup-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success("Data exported successfully");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportResults(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error);

      setImportResults(result.results);
      toast.success("Data imported successfully");
    } catch (error) {
      console.error("Import failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to import data"
      );
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1 transition-colors duration-200">
          Configure your application and manage data
        </p>
      </div>

      <Tabs defaultValue="llm" className="space-y-4">
        <TabsList>
          <TabsTrigger value="llm">
            <Key className="mr-2 h-4 w-4" />
            LLM Configuration
          </TabsTrigger>
          <TabsTrigger value="data">
            <Database className="mr-2 h-4 w-4" />
            Data Management
          </TabsTrigger>
        </TabsList>

        <TabsContent value="llm" className="space-y-4">
          <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
            <CardHeader>
              <CardTitle>API Keys Configuration</CardTitle>
              <CardDescription>
                API keys are configured via environment variables for security.
                Update your <code className="bg-muted px-1 rounded">.env</code>{" "}
                file with your keys.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-muted rounded-lg space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium">Environment Variables</p>
                    <p className="text-muted-foreground mt-1">
                      For security, API keys should be set as environment
                      variables. Create or edit your{" "}
                      <code className="bg-background px-1 rounded">.env</code>{" "}
                      file in the project root.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">OpenAI</h4>
                  <div className="flex gap-2">
                    <Input
                      placeholder="OPENAI_API_KEY"
                      value="OPENAI_API_KEY=sk-..."
                      disabled
                      className="font-mono text-sm"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Get your API key from{" "}
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      platform.openai.com
                    </a>
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Anthropic</h4>
                  <div className="flex gap-2">
                    <Input
                      placeholder="ANTHROPIC_API_KEY"
                      value="ANTHROPIC_API_KEY=sk-ant-..."
                      disabled
                      className="font-mono text-sm"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Get your API key from{" "}
                    <a
                      href="https://console.anthropic.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      console.anthropic.com
                    </a>
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Ollama (Local)</h4>
                  <div className="flex gap-2">
                    <Input
                      placeholder="OLLAMA_BASE_URL"
                      value="OLLAMA_BASE_URL=http://localhost:11434"
                      disabled
                      className="font-mono text-sm"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Install Ollama from{" "}
                    <a
                      href="https://ollama.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      ollama.ai
                    </a>{" "}
                    and run <code className="bg-muted px-1 rounded">ollama run llama3.2</code>
                  </p>
                </div>
              </div>

              <Separator />

              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">Example .env file</h4>
                <pre className="text-xs font-mono bg-background p-3 rounded overflow-x-auto">
{`# Database - Neon DB (PostgreSQL)
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# LLM API Keys
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."

# Ollama (optional)
OLLAMA_BASE_URL="http://localhost:11434"`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-4">
          <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>
                Download all your work logs and reviews as a JSON backup file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleExport} disabled={isExporting}>
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                Export All Data
              </Button>
            </CardContent>
          </Card>

          <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
            <CardHeader>
              <CardTitle>Import Data</CardTitle>
              <CardDescription>
                Restore data from a previously exported backup file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                  id="import-file"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImporting}
                  variant="outline"
                >
                  {isImporting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  Select Backup File
                </Button>
              </div>

              {importResults && (
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <h4 className="font-medium">Import Results</h4>
                  <div className="text-sm space-y-1">
                    <p>
                      Work Logs: {importResults.workLogs.imported} imported,{" "}
                      {importResults.workLogs.skipped} skipped
                    </p>
                    <p>
                      Reviews: {importResults.reviews.imported} imported,{" "}
                      {importResults.reviews.skipped} skipped
                    </p>
                    <p>
                      Settings: {importResults.settings.imported} imported,{" "}
                      {importResults.settings.skipped} skipped
                    </p>
                  </div>
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                Importing will merge data with existing records. Duplicate
                entries will be skipped or updated.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
