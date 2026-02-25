"use client"

import { ShieldX, ArrowLeft, SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface InvalidCertificateProps {
  enrollmentNumber: string
  onReset: () => void
}

export function InvalidCertificate({
  enrollmentNumber,
  onReset,
}: InvalidCertificateProps) {
  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden border-destructive/20 shadow-lg">
      <CardContent className="p-10 flex flex-col items-center text-center">
        <div className="relative mb-6">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10">
            <ShieldX className="w-10 h-10 text-destructive" />
          </div>
          <div className="absolute -bottom-1 -right-1 flex items-center justify-center w-8 h-8 rounded-full bg-card border-2 border-destructive/20">
            <SearchX className="w-4 h-4 text-destructive" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-foreground mb-2">
          Certificate Not Found
        </h2>

        <p className="text-sm text-muted-foreground max-w-md mb-3">
          No certificate was found for enrollment number:
        </p>

        <span className="inline-block px-4 py-2 rounded-lg bg-destructive/5 border border-destructive/15 font-mono text-sm font-semibold text-destructive mb-6">
          {enrollmentNumber}
        </span>

        <p className="text-xs text-muted-foreground max-w-sm mb-8 leading-relaxed">
          Please double-check the enrollment number and try again. Make sure you enter it exactly as shown on your certificate, including any slashes or special characters.
        </p>

        <Button onClick={onReset} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Try Another Number
        </Button>
      </CardContent>
    </Card>
  )
}
