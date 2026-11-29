import type React from "react"
import type { Metadata, Viewport } from "next"
import { DM_Sans, IBM_Plex_Mono, Schibsted_Grotesk } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
})

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
})

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-data",
  weight: ["400", "500"],
})

export const metadata: Metadata = {
  title: "PsyClick: typing-rhythm screening for mental health clinics",
  description: "A Windows app for clinics that times how a client types and moves the cursor during PHQ-9, GAD-7 and 12 written prompts, and flags slowing or agitation for the clinician to review.",
  keywords: ["clinical screening", "psychomotor", "PHQ-9", "GAD-7", "decision support", "healthcare"],
  icons: {
    icon: '/psyclick-icon.png',
    apple: '/psyclick-icon.png',
    shortcut: '/psyclick-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: "#0f2a33",
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* the hero enters on load only when scripts run; without them the page shows finished */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('m-enter')" }} />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
