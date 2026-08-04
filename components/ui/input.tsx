import * as React from "react";
import { cn } from "@/lib/utils/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, error = false, ...props }, ref) {
    return (
      <input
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

Input.displayName = "Input";
