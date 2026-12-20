import appCss from "../globals.css?url";
import type { ReactNode } from "react";
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";

// PATTERN: the root route = Next.js app/layout.tsx.
// `head` replaces `export const metadata`; <HeadContent /> prints it into <head>,
// <Scripts /> loads the client JS that makes the page interactive.
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Devflow" },
      { name: "description", content: "A community-driven Q&A platform for developers" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css" },
      { rel: "icon", href: "/images/site-logo.svg" },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-inter antialiased">
        {/* next-themes is plain React, it works the same as in Next.js */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
