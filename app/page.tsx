"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { SearchForm } from "@/components/search-form"
import { CertificateDisplay } from "@/components/certificate-display"
import { InvalidCertificate } from "@/components/invalid-certificate"
import { ShieldCheck, Lock, Zap } from "lucide-react"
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
    <div className="flex gap-4 p-5 rounded-xl bg-card border border-border/60 hover:border-primary/20 transition-colors">
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function VerifyPage() {
  const [searchId, setSearchId] = useState<string | null>(null)

  const { data, isLoading, error } = useSWR<VerificationResponse>(
    searchId
      ? `/api/verify-certificate?enrollment=${encodeURIComponent(searchId)}`
      : null,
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
  const isNotFound = data && !data.found
  const hasCertificate = data && data.found && data.certificate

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
        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-16 h-16 mb-5">
              <div className="absolute inset-0 rounded-full border-4 border-secondary" />
              <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">
              Verifying Certificate
            </p>
            <p className="text-xs text-muted-foreground">
              Checking enrollment number {searchId}
            </p>
          </div>
        )}

        {/* Error */}
        {error && !data && (
          <div className="flex flex-col items-center text-center py-20">
            <p className="text-sm text-destructive font-medium mb-1">
              Something went wrong
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {error.message || "Please try again later."}
            </p>
            <button
              onClick={handleReset}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {/* Not Found */}
        {showResult && isNotFound && (
          <InvalidCertificate
            enrollmentNumber={searchId}
            onReset={handleReset}
          />
        )}

        {/* Certificate Found - Show Image */}
        {showResult && hasCertificate && (
          <CertificateDisplay
            certificate={data.certificate!}
            onReset={handleReset}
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
                Instantly verify any certificate in seconds
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FeatureCard
                icon={Zap}
                title="Enter Enrollment No."
                description="Type or paste your enrollment number exactly as it appears on your certificate"
              />
              <FeatureCard
                icon={ShieldCheck}
                title="Instant Verification"
                description="We check the number against our secure database and display your certificate"
              />
              <FeatureCard
                icon={Lock}
                title="Secure & Reliable"
                description="Each certificate is uniquely linked to an enrollment number in our system"
              />
            </div>

            <div className="text-center pt-6">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Need help? Contact us at{" "}
                <span className="text-primary font-medium">
                  support@upflairs.com
                </span>
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
