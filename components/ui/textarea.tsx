import * as React from "react";
import { cn } from "@/lib/utils/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, error = false, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-foreground",
          "placeholder:text-muted-foreground focus:outline-none focus:ring-2",
          error
            ? "border-red-500/50 focus:border-red-400 focus:ring-red-500/40"
            : "border-border focus:border-emerald-500 focus:ring-emerald-500/40",
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";