import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "icon";
};

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-[#376b50] text-white hover:bg-[#28523c]",
        variant === "outline" &&
          "border border-[#e1e6e0] bg-white text-[#354039] hover:bg-[#f5f7f4]",
        variant === "ghost" && "text-[#647067] hover:bg-[#f1f4f0]",
        size === "default" && "min-h-11 px-4 text-sm",
        size === "icon" && "size-10",
        className,
      )}
      {...props}
    />
  );
}
