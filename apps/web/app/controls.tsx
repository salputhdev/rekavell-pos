import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
const variants = cva("btn", {
  variants: { variant: { primary: "rv-primary", outline: "rv-outline" } },
});
import type { ComponentProps } from "react";
export function Icon({
  name,
}: {
  name: "eye" | "eye-off" | "arrow-right" | "refresh-cw" | "log-out";
}) {
  return <i aria-hidden="true" className={"ic ic-" + name} />;
}
export function Action({
  children,
  asChild = false,
  variant = "primary",
  type = "button",
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "outline";
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...props}
      type={type}
      className={variants({ variant })}
      data-s="lg"
      data-w="full"
      data-v={variant}
    >
      {children}
    </Comp>
  );
}
