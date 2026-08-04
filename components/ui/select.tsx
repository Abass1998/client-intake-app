import * as React from "react";
import { cn } from "@/lib/utils/utils";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, error = false, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(
          "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-foreground",
          "focus:outline-none focus:ring-2",
          "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_0.75rem_center] bg-no-repeat pr-10",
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

Select.displayName = "Select";