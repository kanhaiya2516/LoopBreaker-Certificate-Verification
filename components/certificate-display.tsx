"use client"

import { format } from "date-fns"
import {
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  CalendarDays,
  GraduationCap,
  User,
  Award,
  BookOpen,
  Clock,
  Copy,
  Check,
} from "lucide-react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Certificate } from "@/lib/types"

interface CertificateDisplayProps {
  certificate: Certificate
  isValid: boolean
}

function StatusBanner({ certificate, isValid }: CertificateDisplayProps) {
  if (isValid) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-success/10 p-4 border border-success/20">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-success/20">
          <ShieldCheck className="w-5 h-5 text-success" />
        </div>
        <div>
          <p className="font-semibold text-success">Verified & Valid</p>
          <p className="text-xs text-success/80">
            This certificate is authentic and currently active
          </p>
        </div>
      </div>
    )
  }

  const isExpired = certificate.status === "expired"

  return (
    <div
      className={`flex items-center gap-3 rounded-xl p-4 border ${
        isExpired
          ? "bg-warning/10 border-warning/20"
          : "bg-destructive/10 border-destructive/20"
      }`}
    >
      <div
        className={`flex items-center justify-center w-10 h-10 rounded-full ${
          isExpired ? "bg-warning/20" : "bg-destructive/20"
        }`}
      >
        {isExpired ? (
          <ShieldAlert className="w-5 h-5 text-warning" />
        ) : (
          <ShieldX className="w-5 h-5 text-destructive" />
        )}
      </div>
      <div>
        <p
          className={`font-semibold ${
            isExpired ? "text-warning" : "text-destructive"
          }`}
        >
          {isExpired ? "Certificate Expired" : "Certificate Revoked"}
        </p>
        <p
          className={`text-xs ${
            isExpired ? "text-warning/80" : "text-destructive/80"
          }`}
        >
          {isExpired
            ? "This certificate has passed its validity period"
            : "This certificate has been revoked by the issuing authority"}
        </p>
      </div>
    </div>
  )
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-secondary shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground text-pretty">
          {value}
        </p>
      </div>
    </div>
  )
}

export function CertificateDisplay({
  certificate,
  isValid,
}: CertificateDisplayProps) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(certificate.certificate_id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden border-border/60 shadow-lg">
      <div className="relative bg-primary/5 px-6 pt-6 pb-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">
              {certificate.certificate_id}
            </span>
            <button
              onClick={handleCopy}
              className="p-1 rounded-md hover:bg-secondary transition-colors"
              aria-label="Copy certificate ID"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </button>
          </div>
          <Badge
            variant={isValid ? "default" : "destructive"}
            className={
              isValid
                ? "bg-success text-success-foreground hover:bg-success/90"
                : certificate.status === "expired"
                  ? "bg-warning text-warning-foreground hover:bg-warning/90"
                  : ""
            }
          >
            {certificate.status === "active"
              ? "Active"
              : certificate.status === "expired"
                ? "Expired"
                : "Revoked"}
          </Badge>
        </div>

        <h2 className="text-xl font-bold text-foreground text-balance">
          {certificate.course_name}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Awarded to{" "}
          <span className="font-semibold text-foreground">
            {certificate.student_name}
          </span>
        </p>
      </div>

      <CardContent className="p-6 space-y-5">
        <StatusBanner certificate={certificate} isValid={isValid} />

        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DetailRow
            icon={User}
            label="Student Name"
            value={certificate.student_name}
          />
          <DetailRow
            icon={BookOpen}
            label="Course"
            value={certificate.course_name}
          />
          {certificate.grade && (
            <DetailRow icon={Award} label="Grade" value={certificate.grade} />
          )}
          {certificate.instructor_name && (
            <DetailRow
              icon={GraduationCap}
              label="Instructor"
              value={certificate.instructor_name}
            />
          )}
          <DetailRow
            icon={CalendarDays}
            label="Issue Date"
            value={format(new Date(certificate.issue_date), "MMMM dd, yyyy")}
          />
          {certificate.expiry_date && (
            <DetailRow
              icon={Clock}
              label="Expiry Date"
              value={format(
                new Date(certificate.expiry_date),
                "MMMM dd, yyyy"
              )}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
