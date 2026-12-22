"use client"

import { useState, useRef, useCallback, type DragEvent } from "react"
import {
  Upload,
  ImagePlus,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
  X,
  FileImage,
  Trash2,
  Pencil,
  Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface CertificateEntry {
  id: string
  file: File
  preview: string
  enrollmentNumber: string
  status: "pending" | "uploading" | "success" | "error"
  error?: string
  isEditingEnrollment: boolean
}

function generateId() {
  return Math.random().toString(36).substring(2, 10)
}

function extractEnrollmentFromFilename(filename: string): string {
  const nameWithoutExt = filename.replace(/\.[^.]+$/, "")
  // Replace common separators with /
  const normalized = nameWithoutExt
    .replace(/[-_\s]+/g, "/")
    .toUpperCase()
  return normalized
}


export default function AdminUploadClient() {

 const [entries, setEntries] = useState<CertificateEntry[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validTypes = ["image/jpeg", "image/png", "image/webp"]

  const addFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files)
    const newEntries: CertificateEntry[] = []

    fileArray.forEach((file) => {
      if (!validTypes.includes(file.type)) return
      if (file.size > 10 * 1024 * 1024) return

      const reader = new FileReader()
      reader.onload = (e) => {
        const entry: CertificateEntry = {
          id: generateId(),
          file,
          preview: e.target?.result as string,
          enrollmentNumber: extractEnrollmentFromFilename(file.name),
          status: "pending",
          isEditingEnrollment: false,
        }
        setEntries((prev) => [...prev, entry])
      }
      reader.readAsDataURL(file)
    })

    return newEntries
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files)
    }
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault()
    setIsDragging(false)
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  function removeAllPending() {
    setEntries((prev) => prev.filter((e) => e.status !== "pending" && e.status !== "error"))
  }

  function updateEnrollment(id: string, value: string) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, enrollmentNumber: value } : e
      )
    )
  }

  function toggleEditEnrollment(id: string) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, isEditingEnrollment: !e.isEditingEnrollment }
          : e
      )
    )
  }

  async function uploadSingle(entryId: string): Promise<CertificateEntry> {

  const currentEntry = entries.find((e) => e.id === entryId)

  if (!currentEntry) return currentEntry as any

  if (!currentEntry.enrollmentNumber.trim()) {
    return {
      ...currentEntry,
      status: "error",
      error: "Enrollment number is required",
    }
  }

  setEntries((prev) =>
    prev.map((e) =>
      e.id === entryId ? { ...e, status: "uploading" } : e
    )
  )

  try {

    const formData = new FormData()
    formData.append("file", currentEntry.file)
    formData.append(
      "enrollment_number",
      currentEntry.enrollmentNumber.trim()
    )

    const res = await fetch("/api/upload-certificate", {
      method: "POST",
      body: formData,
    })

    const data = await res.json()

    if (!res.ok) {
      return {
        ...currentEntry,
        status: "error",
        error: data.error,
      }
    }

    return {
      ...currentEntry,
      status: "success",
    }

  } catch {

    return {
      ...currentEntry,
      status: "error",
      error: "Network error",
    }

  }
}
async function handleUploadAll() {

  setIsUploading(true)

  const pendingEntries = entries.filter(
    (e) => e.status === "pending" || e.status === "error"
  )

  for (const entry of pendingEntries) {

    const result = await uploadSingle(entry.id)

    setEntries((prev) =>
      prev.map((e) => (e.id === result.id ? result : e))
    )
  }

  setIsUploading(false)
}

  const pendingCount = entries.filter(
    (e) => e.status === "pending" || e.status === "error"
  ).length
  const successCount = entries.filter((e) => e.status === "success").length
  const errorCount = entries.filter((e) => e.status === "error").length
  const uploadingCount = entries.filter((e) => e.status === "uploading").length


  async function logout() {

    await fetch("/api/admin/logout", {
      method: "POST"
    })

    window.location.href = "/admin/login"
  }


  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6">
      <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-card sticky top-0 z-20">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Upload className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Upload Certificates
              </h1>
              <p className="text-xs text-muted-foreground">
                Admin Panel - Bulk Upload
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

      <section className="mx-auto max-w-5xl px-4 py-8">
        {/* Drop Zone */}
        <Card
          className={`border-2 border-dashed transition-all cursor-pointer mb-6 ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/40 hover:bg-card"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4">
              <ImagePlus className="w-7 h-7 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1 text-balance text-center">
              {isDragging
                ? "Drop certificate images here"
                : "Drop multiple certificate images here, or click to browse"}
            </p>
            <p className="text-xs text-muted-foreground text-center">
              JPG, PNG, or WebP up to 10MB each. Name files with enrollment
              number (e.g.{" "}
              <span className="font-mono text-foreground">
                UF-0625-6678.jpg
              </span>
              ) for auto-detection.
            </p>
          </CardContent>
        </Card>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files)
            e.target.value = ""
          }}
          className="hidden"
          aria-label="Upload certificate images"
        />

        {/* Stats Bar */}
        {entries.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1 font-mono text-xs">
                {entries.length} total
              </Badge>
              {pendingCount > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 font-mono text-xs border-primary/30 text-primary"
                >
                  {pendingCount} ready
                </Badge>
              )}
              {uploadingCount > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 font-mono text-xs border-warning/30 text-warning-foreground"
                >
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {uploadingCount} uploading
                </Badge>
              )}
              {successCount > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 font-mono text-xs border-success/30 text-success"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {successCount} done
                </Badge>
              )}
              {errorCount > 0 && (
                <Badge
                  variant="outline"
                  className="gap-1 font-mono text-xs border-destructive/30 text-destructive"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errorCount} failed
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {pendingCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground text-xs gap-1"
                  onClick={removeAllPending}
                  disabled={isUploading}
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Queue
                </Button>
              )}
              <Button
                size="sm"
                className="gap-1.5"
                onClick={handleUploadAll}
                disabled={isUploading || pendingCount === 0}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Uploading {uploadingCount} of {pendingCount + uploadingCount + successCount + errorCount}...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    Upload All ({pendingCount})
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Certificate Queue */}
        {entries.length > 0 && (
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card
                key={entry.id}
                className={`overflow-hidden transition-all ${
                  entry.status === "success"
                    ? "border-success/30 bg-success/5"
                    : entry.status === "error"
                    ? "border-destructive/30 bg-destructive/5"
                    : entry.status === "uploading"
                    ? "border-primary/30 bg-primary/5"
                    : "border-border"
                }`}
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Thumbnail */}
                  <div className="relative w-full sm:w-48 h-32 sm:h-auto shrink-0 bg-muted">
                    <img
                      src={entry.preview}
                      alt={`Certificate ${entry.enrollmentNumber}`}
                      className="w-full h-full object-cover"
                    />
                    {entry.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                        <Loader2 className="w-6 h-6 text-primary animate-spin" />
                      </div>
                    )}
                    {entry.status === "success" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-success/10">
                        <CheckCircle2 className="w-8 h-8 text-success" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      {/* Enrollment Number Row */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground font-medium shrink-0">
                          Enrollment No:
                        </span>
                        {entry.isEditingEnrollment &&
                        entry.status !== "success" ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <Input
                              value={entry.enrollmentNumber}
                              onChange={(e) =>
                                updateEnrollment(entry.id, e.target.value)
                              }
                              className="h-7 text-sm font-mono bg-background"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  toggleEditEnrollment(entry.id)
                              }}
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 shrink-0"
                              onClick={() => toggleEditEnrollment(entry.id)}
                            >
                              <Check className="w-3.5 h-3.5 text-success" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-sm font-semibold text-foreground">
                              {entry.enrollmentNumber || "(empty)"}
                            </span>
                            {entry.status !== "success" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() =>
                                  toggleEditEnrollment(entry.id)
                                }
                              >
                                <Pencil className="w-3 h-3 text-muted-foreground" />
                              </Button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* File info */}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FileImage className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {entry.file.name}
                        </span>
                        <span className="shrink-0">
                          ({(entry.file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>

                      {/* Error */}
                      {entry.status === "error" && entry.error && (
                        <div className="flex items-center gap-1.5 text-xs text-destructive">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {entry.error}
                        </div>
                      )}

                      {/* Success */}
                      {entry.status === "success" && (
                        <div className="flex items-center gap-1.5 text-xs text-success">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Uploaded successfully
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    {entry.status !== "success" &&
                      entry.status !== "uploading" && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-destructive hover:text-destructive gap-1"
                            onClick={() => removeEntry(entry.id)}
                          >
                            <X className="w-3 h-3" />
                            Remove
                          </Button>
                        </div>
                      )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {entries.length === 0 && (
          <div className="mt-4 rounded-xl bg-secondary/50 border border-border/60 p-6">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              How to upload multiple certificates
            </h3>
            <ol className="space-y-2.5 text-xs text-muted-foreground leading-relaxed">
              <li className="flex gap-2.5">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[10px] shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong className="text-foreground">
                    Name your image files
                  </strong>{" "}
                  with the enrollment number. For example:{" "}
                  <span className="font-mono text-foreground">
                    UF-0625-6678.jpg
                  </span>{" "}
                  will auto-detect as{" "}
                  <span className="font-mono text-foreground">
                    UF/0625/6678
                  </span>
                  . Dashes, underscores, and spaces become "/".
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[10px] shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong className="text-foreground">
                    Drag and drop all images
                  </strong>{" "}
                  onto the upload area above, or click to browse and select
                  multiple files at once.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[10px] shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong className="text-foreground">
                    Review enrollment numbers
                  </strong>{" "}
                  -- click the pencil icon to edit any enrollment number that
                  was not detected correctly.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[10px] shrink-0 mt-0.5">
                  4
                </span>
                <span>
                  <strong className="text-foreground">
                    Click "Upload All"
                  </strong>{" "}
                  to upload all certificates to the database in one go.
                  Students can then verify them on the{" "}
                  <Link href="/" className="text-primary hover:underline">
                    verification page
                  </Link>
                  .
                </span>
              </li>
            </ol>
          </div>
        )}
      </section>
    </main>
      

      <Button
        variant="destructive"
        onClick={logout}
      >
        Logout
      </Button>

    </main>
  )
}