import * as React from "react";
import { cn } from "@/lib/utils";

export interface NeonInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const NeonInput = React.forwardRef<HTMLInputElement, NeonInputProps>(
  ({ className, type, label, error, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-muted-foreground">
            {label}
          </label>
        )}
        <input
          type={type}
          className={cn(
            "flex h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground backdrop-blur-sm transition-all duration-300",
            "placeholder:text-muted-foreground/50",
            "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
            "hover:border-white/20 hover:bg-white/[0.07]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive focus:border-destructive focus:ring-destructive/20",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}
      </div>
    );
  }
);
NeonInput.displayName = "NeonInput";

const NeonTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }
>(({ className, label, error, ...props }, ref) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium text-muted-foreground">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          "flex min-h-[120px] w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground backdrop-blur-sm transition-all duration-300 resize-none",
          "placeholder:text-muted-foreground/50",
          "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
          "hover:border-white/20 hover:bg-white/[0.07]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive focus:border-destructive focus:ring-destructive/20",
          className
        )}
        ref={ref}
        {...props}
      />
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  );
});
NeonTextarea.displayName = "NeonTextarea";

export { NeonInput, NeonTextarea };
