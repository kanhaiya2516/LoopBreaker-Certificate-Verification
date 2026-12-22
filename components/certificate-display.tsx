"use client"

import { ShieldCheck, Download, ArrowLeft, Copy, Check, Printer } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Certificate } from "@/lib/types"

interface CertificateDisplayProps {
  certificate: Certificate
  onReset: () => void
}

export function CertificateDisplay({
  certificate,
  onReset,
}: CertificateDisplayProps) {

  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(certificate.enrollment_number)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // DIRECT DOWNLOAD
  function handleDownload() {

    const link = document.createElement("a")

    link.href = `/api/download-certificate?enrollment=${encodeURIComponent(
      certificate.enrollment_number
    )}`

    link.download = `Certificate-${certificate.enrollment_number}.jpg`

    document.body.appendChild(link)

    link.click()

    document.body.removeChild(link)
  }

  // PRINT ONLY CERTIFICATE IMAGE
  function handlePrint() {

    window.open(
      `/api/download-certificate?action=print&enrollment=${encodeURIComponent(
        certificate.enrollment_number
      )}`,
      "_blank"
    )
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">

      {/* Success Banner */}
      <div className="flex items-center gap-3 rounded-xl bg-success/10 p-4 border border-success/20">

        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-success/20 shrink-0">
          <ShieldCheck className="w-5 h-5 text-success" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-success">
            Certificate Verified
          </p>

          <p className="text-xs text-success/80">
            This certificate is authentic and verified in our records.
          </p>
        </div>

        <Badge className="bg-success text-success-foreground">
          Valid
        </Badge>

      </div>


      {/* Enrollment Number */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">

        <div className="flex items-center gap-2">

          <span className="text-sm text-muted-foreground">
            Enrollment No:
          </span>

          <span className="font-mono text-sm font-semibold text-foreground">
            {certificate.enrollment_number}
          </span>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-secondary transition-colors"
          >

            {copied ? (
              <Check className="w-3.5 h-3.5 text-success" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-muted-foreground" />
            )}

          </button>

        </div>


        {/* Buttons */}
        <div className="flex gap-2">

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="gap-1.5"
          >

            <Download className="w-3.5 h-3.5" />
            Download

          </Button>


          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="gap-1.5"
          >

            <Printer className="w-3.5 h-3.5" />
            Print

          </Button>


          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="gap-1.5"
          >

            <ArrowLeft className="w-3.5 h-3.5" />
            New Search

          </Button>

        </div>
      </div>


      {/* Certificate Image */}
      <div className="rounded-xl border border-border/60 overflow-hidden shadow-lg bg-card">

        <img
          src={certificate.certificate_image_url}
          alt={`Certificate ${certificate.enrollment_number}`}
          className="w-full h-auto object-contain"
          loading="eager"
        />

      </div>

    </div>
  )
}