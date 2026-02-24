"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { SearchForm } from "@/components/search-form"
import { CertificateDisplay } from "@/components/certificate-display"
import { InvalidCertificate } from "@/components/invalid-certificate"
import { ShieldCheck, Lock, Clock, Search } from "lucide-react"
import type { VerificationResponse } from "@/lib/types"

async function fetcher(url: string): Promise<VerificationResponse> {
  const res = await fetch(url)
  const data = await res.json()
  if (!res.ok && res.status !== 404) {
    throw new Error(data.error || "Failed to verify certificate")
  }
  return data
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
}) {
  return (
    <div className="flex gap-3 p-4 rounded-xl bg-card border border-border/60">
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function VerifyPage() {
  const [searchId, setSearchId] = useState<string | null>(null)

  const { data, isLoading, error } = useSWR<VerificationResponse>(
    searchId ? `/api/verify-certificate?id=${encodeURIComponent(searchId)}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  )

  const handleSearch = useCallback((id: string) => {
    setSearchId(id.toUpperCase())
  }, [])

  const handleReset = useCallback(() => {
    setSearchId(null)
  }, [])

  const showResult = searchId && !isLoading && (data || error)
  const isNotFound = data && !data.valid && !data.certificate
  const hasCertificate = data && data.certificate

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-primary)/0.06,transparent_70%)]" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 sm:py-20">
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
        </div>
      </section>

      {/* Results Section */}
      <section className="mx-auto max-w-4xl px-4 py-10">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="relative w-16 h-16 mb-5">
              <div className="absolute inset-0 rounded-full border-4 border-secondary" />
              <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">
              Verifying Certificate
            </p>
            <p className="text-xs text-muted-foreground">
              Checking our records for {searchId}
            </p>
          </div>
        )}

        {error && !data && (
          <div className="flex flex-col items-center text-center py-16">
            <p className="text-sm text-destructive font-medium mb-1">
              Something went wrong
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {error.message || "Please try again later."}
            </p>
            <button
              onClick={handleReset}
              className="text-xs text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {showResult && isNotFound && (
          <InvalidCertificate
            certificateId={searchId}
            onReset={handleReset}
          />
        )}

        {showResult && hasCertificate && (
          <CertificateDisplay
            certificate={data.certificate!}
            isValid={data.valid}
          />
        )}

        {/* Features - shown when no search is active */}
        {!searchId && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-lg font-semibold text-foreground">
                How It Works
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Verify any certificate in three simple steps
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FeatureCard
                icon={Search}
                title="Enter Certificate ID"
                description="Type or paste the unique certificate ID printed on your certificate document"
              />
              <FeatureCard
                icon={ShieldCheck}
                title="Instant Verification"
                description="Our system checks the certificate against our secure database in real-time"
              />
              <FeatureCard
                icon={Lock}
                title="Secure & Tamper-Proof"
                description="Each certificate has a unique ID that cannot be forged or duplicated"
              />
              <FeatureCard
                icon={Clock}
                title="Validity Check"
                description="We verify the current status including active, expired, or revoked certificates"
              />
            </div>

            <div className="text-center pt-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Having trouble verifying? Contact our support team at{" "}
                <span className="text-primary font-medium">
                  support@company.com
                </span>
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
