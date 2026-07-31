import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] text-white shadow-[0_4px_12px_rgba(91,110,255,0.3)] hover:-translate-y-0.5 hover:bg-[linear-gradient(135deg,#4A5EEE_0%,#6A7EEE_100%)] hover:shadow-[0_6px_16px_rgba(91,110,255,0.4)] active:translate-y-0",
        secondary:
          "border-2 border-primary bg-transparent text-primary hover:border-[#7B8FFF] hover:bg-[rgba(91,110,255,0.1)] hover:text-[#7B8FFF]",
        ghost: "text-gray-medium hover:bg-[rgba(91,110,255,0.1)] hover:text-primary-light",
        outline:
          "border border-[rgba(91,110,255,0.3)] bg-[rgba(91,110,255,0.1)] text-primary hover:bg-[rgba(91,110,255,0.2)]",
        destructive: "bg-error/10 text-error border border-error/30 hover:bg-error/20",
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 rounded-md px-4 text-xs",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
