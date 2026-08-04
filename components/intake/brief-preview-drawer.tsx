"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import { MarkdownPreview } from "@/components/intake/markdown-preview";
import { PdfDownloadButton } from "@/components/intake/pdf-download-button";
import type { QuestionnaireData } from "@/types/intake";

interface BriefPreviewDrawerProps {
  open: boolean;
  onClose: () => void;
  markdown: string;
  data: QuestionnaireData;
}

export function BriefPreviewDrawer({
  open,
  onClose,
  markdown,
  data,
}: BriefPreviewDrawerProps) {
  const [copied, setCopied] = useState(false);
  const fileName = useMemo(
    () =>
      `${data.client_info.projectName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "client-brief"}`,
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
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-border bg-background shadow-2xl"
            role="dialog"
            aria-label="Brief preview"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Brief Preview
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live markdown compiled from your intake responses.
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-border px-6 py-3">
              <button
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied!" : "Copy Markdown"}
              </button>

              <PdfDownloadButton data={data} fileName={fileName} />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <MarkdownPreview content={markdown} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}