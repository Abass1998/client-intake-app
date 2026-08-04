"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Eye, Pencil } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MarkdownPreview } from "@/components/intake/markdown-preview";
import { BriefPreviewDrawer } from "@/components/intake/brief-preview-drawer";
import { PdfDownloadButton } from "@/components/intake/pdf-download-button";
import type { QuestionnaireData } from "@/types/intake";

interface BriefViewerProps {
  projectId: string;
  markdown: string;
  data: QuestionnaireData;
  status: string;
  projectTitle: string;
}

export function BriefViewer({
  projectId,
  markdown,
  data,
  status,
  projectTitle,
}: BriefViewerProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const fileName = useMemo(
    () =>
      data.client_info.projectName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") ||
      "client-brief",
    [data.client_info.projectName]
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      toast.success("Markdown copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy markdown.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {projectTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {status === "completed"
              ? "This brief has been generated."
              : "Draft brief — keep refining your answers."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => void handleCopy()}>
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied!" : "Copy Markdown"}
          </Button>

          <PdfDownloadButton data={data} fileName={fileName} />

          <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>

          <Link href={`/intake/${projectId}/edit`}>
            <Button variant="primary">
              <Pencil className="h-4 w-4" />
              Edit Draft
            </Button>
          </Link>
        </div>
      </div>

      <MarkdownPreview content={markdown} />

      <BriefPreviewDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        markdown={markdown}
        data={data}
      />
    </div>
  );
}