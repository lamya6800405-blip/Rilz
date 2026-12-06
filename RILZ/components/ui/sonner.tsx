"use client"

import * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

const Toaster = ({ theme, ...props }: ToasterProps) => {
  return (
    <Sonner
      theme={theme ?? "light"}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4 text-[var(--color-success)]" />
        ),
        info: <InfoIcon className="size-4 text-[var(--color-text-accent)]" />,
        warning: (
          <TriangleAlertIcon className="size-4 text-[var(--color-warning)]" />
        ),
        error: <OctagonXIcon className="size-4 text-[var(--color-error)]" />,
        loading: (
          <Loader2Icon className="size-4 animate-spin text-[var(--color-text-accent)]" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--color-modal)",
          "--normal-text": "var(--color-text-primary)",
          "--normal-border": "var(--color-border)",
          "--border-radius": "9999px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "rounded-full border border-[var(--color-border)] bg-[var(--color-modal)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] shadow-[var(--shadow-md)] backdrop-blur-md",
          description: "text-xs text-[var(--color-text-muted)]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
