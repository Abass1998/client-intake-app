import * as React from "react";
import { cn } from "@/lib/utils/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "default" | "sm" | "lg" | "icon";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500/50",
  secondary:
    "border border-border bg-muted text-foreground hover:bg-slate-200 dark:hover:bg-slate-800 focus:ring-emerald-500/40",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
  danger:
    "bg-red-500/10 text-red-600 border border-red-500/20 hover:bg-red-500/20 dark:text-red-400",
};

const sizeStyles: Record<ButtonSize, string> = {
  default: "px-4 py-2.5 text-sm",
  sm: "px-3 py-1.5 text-xs",
  lg: "px-6 py-3 text-base",
  icon: "h-9 w-9",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  className,
  variant = "primary",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition",
        "focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    />
  );
}