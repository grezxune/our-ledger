"use client";

import { useRef, useState } from "react";
import { Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputField } from "@/components/ui/field";

interface StatementUploadProps {
  entityId: string;
  defaultMonth: string;
  onAnalyzedAction: (importId: string) => void;
}

/**
 * Upload form that sends a statement to the AI analysis endpoint and reports progress.
 */
export function StatementUpload({ entityId, defaultMonth, onAnalyzedAction }: StatementUploadProps) {
  const [month, setMonth] = useState(defaultMonth);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a statement file to analyze.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("month", month);

    setIsAnalyzing(true);
    try {
      const response = await fetch(`/api/entity/${entityId}/statements/analyze`, {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to analyze statement.");
      }
      setFileName(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onAnalyzedAction(payload.importId);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to analyze statement.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <Card title="Analyze a Statement">
      <p className="text-sm text-foreground/75">
        Upload a credit card or bank statement (PDF, CSV, image, or text). The assistant extracts each
        transaction, categorizes spending, and flags categories where you are over budget.
      </p>
      <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground/85" htmlFor="statement-file">
            Statement file
          </label>
          <input
            accept=".pdf,.csv,.txt,image/*"
            className="block w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-accent/15 file:px-3 file:py-1 file:text-sm file:text-foreground hover:border-accent/60"
            id="statement-file"
            name="file"
            onChange={(event) => setFileName(event.target.files?.[0]?.name || null)}
            ref={fileInputRef}
            type="file"
          />
          {fileName ? <p className="mt-1 truncate text-xs text-foreground/60">{fileName}</p> : null}
        </div>
        <InputField
          label="Statement month"
          name="month"
          onChange={(event) => setMonth(event.target.value)}
          type="month"
          value={month}
        />
        <Button className="inline-flex items-center justify-center gap-2" disabled={isAnalyzing} type="submit">
          {isAnalyzing ? (
            <>
              <Sparkles aria-hidden className="size-4 animate-pulse" />
              Analyzing…
            </>
          ) : (
            <>
              <Upload aria-hidden className="size-4" />
              Analyze
            </>
          )}
        </Button>
      </form>
      {isAnalyzing ? (
        <p className="mt-3 text-xs text-foreground/65">
          Reading the statement and classifying transactions. This can take up to a minute for long PDFs.
        </p>
      ) : null}
      {error ? <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
    </Card>
  );
}
