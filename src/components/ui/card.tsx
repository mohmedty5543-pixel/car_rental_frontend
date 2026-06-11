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

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div
        ref={ref}
        className={cn("rounded-xl border bg-card text-card-foreground shadow", className)}
        {...filteredProps}
      />
    );
  },
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...filteredProps} />
    );
  },
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div
        ref={ref}
        className={cn("font-semibold leading-none tracking-tight", className)}
        {...filteredProps}
      />
    );
  },
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div ref={ref} className={cn("text-sm text-muted-foreground", className)} {...filteredProps} />
    );
  },
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div ref={ref} className={cn("p-6 pt-0", className)} {...filteredProps} />
    );
  },
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...filteredProps} />
    );
  },
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
