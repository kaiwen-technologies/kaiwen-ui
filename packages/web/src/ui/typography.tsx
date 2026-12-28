import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils.ts"

const textVariants = cva("", {
  variants: {
    variant: {
      title: "text-2xl font-semibold tracking-tight text-balance",
      heading: "text-lg font-semibold text-balance",
      subheading: "text-base font-medium",
      body: "text-md leading-(--k-leading-content) text-pretty",
      ui: "text-sm",
      secondary: "text-muted-foreground text-xs",
      caption: "text-subtle-foreground text-2xs",
      code: "bg-muted rounded-sm px-1 py-0.5 font-mono text-[0.9em]",
    },
  },
  defaultVariants: { variant: "ui" },
})
const tags = {
  title: "h1",
  heading: "h2",
  subheading: "h3",
  body: "p",
  ui: "span",
  secondary: "span",
  caption: "span",
  code: "code",
} as const

export interface TextProps extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof textVariants> {
  /** Override the element when the visual size and the heading level differ. */
  as?: React.ElementType
}
export function Text({ variant, as, className, ...props }: TextProps) {
  const Tag = as ?? tags[variant ?? "ui"]
  return <Tag data-slot="text" className={cn(textVariants({ variant }), className)} {...props} />
}

/** Styles raw HTML such as rendered Markdown. */
export function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prose"
      className={cn(
        "text-md leading-(--k-leading-content) max-w-[70ch] [&>*+*]:mt-4 [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:text-muted-foreground [&_blockquote]:border-s-2 [&_blockquote]:ps-4 [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-8 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:ps-6 [&_pre]:bg-surface-recessed [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:p-3 [&_pre]:text-sm [&_ul]:list-disc [&_ul]:ps-6",
        className,
      )}
      {...props}
    />
  )
}
