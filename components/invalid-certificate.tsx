"use client"

import { ShieldX, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface InvalidCertificateProps {
  certificateId: string
  onReset: () => void
}

export function InvalidCertificate({
  certificateId,
  onReset,
}: InvalidCertificateProps) {
  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden border-destructive/20 shadow-lg">
      <CardContent className="p-8 flex flex-col items-center text-center">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-5">
          <ShieldX className="w-8 h-8 text-destructive" />
        </div>

        <h2 className="text-xl font-bold text-foreground mb-2">
          Certificate Not Found
        </h2>

        <p className="text-sm text-muted-foreground max-w-md mb-2">
          No certificate was found matching the ID:
        </p>

        <span className="inline-block px-3 py-1.5 rounded-md bg-secondary font-mono text-sm text-secondary-foreground mb-5">
          {certificateId}
        </span>

        <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
          Please double-check the certificate ID and try again. If you believe
          this is an error, please contact our support team for assistance.
        </p>

        <Button variant="outline" onClick={onReset} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Try Another ID
        </Button>
      </CardContent>
    </Card>
  )
}
