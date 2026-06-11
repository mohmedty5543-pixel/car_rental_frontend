import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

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

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  const filteredProps = filterMuiProps(props);
  return <div className={cn(badgeVariants({ variant }), className)} {...filteredProps} />;
}

export { Badge, badgeVariants };
