/**
 * Filter out MUI-specific props that should not be spread to DOM elements.
 * This prevents React warnings about unrecognized props on DOM elements.
 * 
 * Filters out props that are specific to MUI components and MUI system props
 * that can cause "React does not recognize the `X` prop on a DOM element" warnings.
 */
export function filterMuiProps(props: Record<string, any>): Record<string, any> {
  const muiPropsToFilter = new Set([
    // Common MUI layout/spacing props
    "alignItems",
    "justifyContent",
    "alignContent",
    "flexDirection",
    "flexWrap",
    "gap",
    "rowGap",
    "columnGap",
    "spacing",
    "direction",
    
    // TextField and Input related props (MUI-specific)
    "InputProps",
    "InputLabelProps",
    "inputProps",
    "FormHelperTextProps",
    "SelectProps",
    
    // Boolean attributes that should be strings on native elements
    "item", // Grid item prop passed as boolean
    
    // MUI component-specific props
    "variant",
    "component",
    "slots",
    "slotProps",
    "classes",
    "sx",
    
    // Other MUI-only props
    "fullWidth",
    "helperText",
    "error",
    "FormControlProps",
  ]);

  const filtered: Record<string, any> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!muiPropsToFilter.has(key)) {
      filtered[key] = value;
    }
  }
  return filtered;
}
