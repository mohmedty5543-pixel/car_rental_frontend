import * as React from "react";

import { cn } from "@/lib/utils";

const filterMuiProps = (props: Record<string, any>): Record<string, any> => {
  const muiPropsToFilter = new Set([
    "alignItems", "justifyContent", "alignContent", "flexDirection", "flexWrap",
    "gap", "rowGap", "columnGap", "spacing", "direction",
    "InputProps", "InputLabelProps", "inputProps", "FormHelperTextProps", "SelectProps",
    "item", "component", "slots", "slotProps", "classes", "sx",
    "fullWidth", "helperText", "error", "FormControlProps",
  ]);
  const filtered: Record<string, any> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!muiPropsToFilter.has(key)) {
      filtered[key] = value;
    }
  }
  return filtered;
};

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <textarea
        className={cn(
          "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={ref}
        {...filteredProps}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
