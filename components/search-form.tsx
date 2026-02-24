"use client"

import { useState, type FormEvent } from "react"
import { Search, Loader2, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface SearchFormProps {
  onSearch: (id: string) => void
  isLoading: boolean
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [certificateId, setCertificateId] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (certificateId.trim()) {
      onSearch(certificateId.trim())
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
          <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">
            Certificate Verification
          </h1>
          <p className="text-sm text-muted-foreground">
            Verify the authenticity of certificates issued by our organization
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Enter Certificate ID (e.g., CERT-2024-001)"
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            className="pl-10 h-12 text-base bg-card border-border font-mono"
            disabled={isLoading}
            aria-label="Certificate ID"
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading || !certificateId.trim()}
          className="h-12 px-6 text-base font-medium"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="sr-only">Verifying</span>
            </>
          ) : (
            "Verify"
          )}
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <p className="w-full text-xs text-muted-foreground mb-1">Try sample IDs:</p>
        {["CERT-2024-001", "CERT-2024-003", "CERT-2023-099"].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setCertificateId(id)
              onSearch(id)
            }}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs font-mono rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            {id}
          </button>
        ))}
      </div>
    </div>
  )
}
