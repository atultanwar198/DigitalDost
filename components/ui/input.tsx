import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-12 w-full rounded-xl border border-[#e1e6e0] bg-white px-3.5 text-sm text-[#202821] outline-none placeholder:text-[#a0a8a1] focus:border-[#85a58d]",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
