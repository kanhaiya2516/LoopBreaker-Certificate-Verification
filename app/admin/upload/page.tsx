"use client"

import { useState, useRef, type FormEvent, type DragEvent } from "react"
import {
  Upload,
  ImagePlus,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
  X,
  FileImage,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

interface UploadResult {
  success: boolean
  enrollment_number?: string
  image_url?: string
  error?: string
}

export default function AdminUploadPage() {
  const [enrollmentNumber, setEnrollmentNumber] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileSelect(selectedFile: File) {
    const validTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!validTypes.includes(selectedFile.type)) {
      setResult({ success: false, error: "Only JPG, PNG, and WebP images are allowed" })
      return
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setResult({ success: false, error: "Image must be smaller than 10MB" })
      return
    }
    setFile(selectedFile)
    setResult(null)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(selectedFile)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) handleFileSelect(droppedFile)
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault()
    setIsDragging(false)
  }

  function removeFile() {
    setFile(null)
    setPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!file || !enrollmentNumber.trim()) return

    setIsUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("enrollment_number", enrollmentNumber.trim())

      const res = await fetch("/api/upload-certificate", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        setResult({ success: false, error: data.error })
      } else {
        setResult({
          success: true,
          enrollment_number: data.enrollment_number,
          image_url: data.image_url,
        })
        // Reset form on success
        setEnrollmentNumber("")
        setFile(null)
        setPreview(null)
        if (fileInputRef.current) fileInputRef.current.value = ""
      }
    } catch {
      setResult({ success: false, error: "Network error. Please try again." })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-3xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Upload className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Upload Certificate
              </h1>
              <p className="text-xs text-muted-foreground">
                Admin Panel
              </p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              Verify Page
            </Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-10">
        {/* Success Message */}
        {result?.success && (
          <div className="mb-6 rounded-xl bg-success/10 border border-success/20 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-success text-sm">
                  Certificate Uploaded Successfully
                </p>
                <p className="text-xs text-success/80">
                  Enrollment number{" "}
                  <span className="font-mono font-bold">
                    {result.enrollment_number}
                  </span>{" "}
                  has been added to the database.
                </p>
                <p className="text-xs text-muted-foreground pt-1">
                  Students can now verify this certificate on the{" "}
                  <Link href="/" className="text-primary hover:underline">
                    verification page
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {result && !result.success && (
          <div className="mb-6 rounded-xl bg-destructive/10 border border-destructive/20 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive text-sm">
                  Upload Failed
                </p>
                <p className="text-xs text-destructive/80 mt-0.5">
                  {result.error}
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Enrollment Number Input */}
          <div className="space-y-2">
            <label
              htmlFor="enrollment"
              className="text-sm font-medium text-foreground"
            >
              Enrollment Number
            </label>
            <Input
              id="enrollment"
              type="text"
              placeholder="e.g. UF/0625/6678"
              value={enrollmentNumber}
              onChange={(e) => setEnrollmentNumber(e.target.value)}
              className="h-12 text-base font-mono bg-card"
              disabled={isUploading}
              required
            />
            <p className="text-xs text-muted-foreground">
              Enter the enrollment number exactly as it appears on the
              certificate.
            </p>
          </div>

          {/* File Upload Area */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Certificate Image
            </label>

            {!file ? (
              <Card
                className={`border-2 border-dashed transition-colors cursor-pointer ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40 hover:bg-card"
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4">
                    <ImagePlus className="w-7 h-7 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">
                    {isDragging
                      ? "Drop your certificate image here"
                      : "Click or drag to upload certificate image"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, or WebP up to 10MB
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="relative">
                  <img
                    src={preview || ""}
                    alt="Certificate preview"
                    className="w-full h-auto object-contain max-h-[400px] bg-muted"
                  />
                  <button
                    type="button"
                    onClick={removeFile}
                    className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full bg-foreground/80 text-background hover:bg-foreground transition-colors cursor-pointer"
                    aria-label="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3 p-3 border-t border-border/60 bg-card">
                  <FileImage className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0]
                if (selectedFile) handleFileSelect(selectedFile)
              }}
              className="hidden"
              aria-label="Upload certificate image"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isUploading || !file || !enrollmentNumber.trim()}
            className="w-full h-12 text-base font-medium gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading Certificate...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Certificate
              </>
            )}
          </Button>
        </form>

        {/* Info Box */}
        <div className="mt-8 rounded-xl bg-secondary/50 border border-border/60 p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            How it works
          </h3>
          <ol className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            <li className="flex gap-2">
              <span className="font-bold text-foreground shrink-0">1.</span>
              Enter the enrollment number from the certificate (e.g. UF/0625/6678)
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-foreground shrink-0">2.</span>
              Upload the certificate image (JPG, PNG, or WebP)
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-foreground shrink-0">3.</span>
              The image is stored securely on Vercel Blob and the enrollment
              number is saved in the database
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-foreground shrink-0">4.</span>
              Students can then verify their certificate by entering the
              enrollment number on the{" "}
              <Link href="/" className="text-primary hover:underline">
                verification page
              </Link>
            </li>
          </ol>
        </div>
      </section>
    </main>
  )
}
