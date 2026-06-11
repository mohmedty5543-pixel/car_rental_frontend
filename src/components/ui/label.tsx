"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const filterMuiProps = (props: Record<string, any>): Record<string, any> => {
  const muiPropsToFilter = new Set([
    \"alignItems\", \"justifyContent\", \"alignContent\", \"flexDirection\", \"flexWrap\",
    \"gap\", \"rowGap\", \"columnGap\", \"spacing\", \"direction\",
    \"InputProps\", \"InputLabelProps\", \"inputProps\", \"FormHelperTextProps\", \"SelectProps\",
    \"item\", \"component\", \"slots\", \"slotProps\", \"classes\", \"sx\",
    \"fullWidth\", \"helperText\", \"error\", \"FormControlProps\",
  ]);
  const filtered: Record<string, any> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!muiPropsToFilter.has(key)) {
      filtered[key] = value;
    }
  }
  return filtered;
};

const labelVariants = cva(
  \"text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70\",
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => {
  const filteredProps = filterMuiProps(props);
  return (
    <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...filteredProps} />
  );
});
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
