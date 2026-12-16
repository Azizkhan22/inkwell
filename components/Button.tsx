import type { ButtonHTMLAttributes } from "react";

import { SpinnerIcon } from "@/components/icons";

const VARIANTS = {
  primary: "bg-accent text-white shadow-sm hover:bg-accent-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-paper",
  danger: "bg-danger text-white shadow-sm hover:bg-danger-hover",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  /** Shows a spinner and disables the button. */
  pending?: boolean;
};

export function Button({
  variant = "primary",
  pending = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {pending && <SpinnerIcon className="size-4" />}
      {children}
    </button>
  );
}
