import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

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

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => {
  const filteredProps = filterMuiProps(props);
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        "grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        className,
      )}
      {...filteredProps}
    >
      <CheckboxPrimitive.Indicator className={cn("grid place-content-center text-current")}>
        <Check className="h-4 w-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
