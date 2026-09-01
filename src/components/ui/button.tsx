import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-[#1a1715] shadow-[0_4px_14px_rgba(217,119,87,0.2)] hover:bg-primary-hover hover:shadow-[0_6px_18px_rgba(217,119,87,0.28)] active:scale-[0.98]",
        secondary:
          "border border-white/20 bg-transparent text-primary-light hover:border-primary hover:bg-white/5 hover:text-white",
        ghost: "text-gray-medium hover:bg-white/5 hover:text-primary-light",
        outline:
          "border border-white/20 bg-transparent text-primary-light hover:border-primary hover:bg-white/5",
        destructive: "border border-white/15 bg-transparent text-error hover:bg-white/5",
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
