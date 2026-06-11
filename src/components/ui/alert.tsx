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

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        destructive:
          "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => {
  const filteredProps = filterMuiProps(props);
  return (
    <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...filteredProps} />
  );
});
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => {
    const filteredProps = filterMuiProps(props);
    return (
      <h5
        ref={ref}
        className={cn("mb-1 font-medium leading-none tracking-tight", className)}
        {...filteredProps}
      />
    );
  },
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const filteredProps = filterMuiProps(props);
  return (
    <div ref={ref} className={cn("text-sm [&_p]:leading-relaxed", className)} {...filteredProps} />
  );
});
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
