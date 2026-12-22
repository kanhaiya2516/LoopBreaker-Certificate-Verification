import { put } from "@vercel/blob"
import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {

  try{
    const formData = await request.formData()

    const file = formData.get("file") as File
    const enrollmentFromForm = formData.get("enrollment_number") as string | null

    if (!file) {
      return NextResponse.json(
        { error: "Certificate image is required" },
        { status: 400 }
      )
    }

    // =========================
    // FILE VALIDATION
    // =========================

    const validTypes = ["image/jpeg", "image/png", "image/webp"]

    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are allowed" },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be smaller than 10MB" },
        { status: 400 }
      )
    }

    // =========================
    // GET ENROLLMENT NUMBER
    // =========================

    const originalName = file.name
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "")

    // If admin edited the enrollment number, use that
    let enrollmentNumber = enrollmentFromForm?.trim()

    // Otherwise detect from filename
    if (!enrollmentNumber) {
      enrollmentNumber = nameWithoutExt
        .replace(/[-_\s]+/g, "/")
        .toUpperCase()
    }

    if (!enrollmentNumber) {
      return NextResponse.json(
        { error: "Enrollment number is required" },
        { status: 400 }
      )
    }

    enrollmentNumber = enrollmentNumber.toUpperCase()

    // =========================
    // CHECK IF ALREADY EXISTS
    // =========================

    const supabase = await createClient()

    const { data: existing } = await supabase
      .from("certificates")
      .select("enrollment_number")
      .eq("enrollment_number", enrollmentNumber)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: "A certificate with this enrollment number already exists" },
        { status: 409 }
      )
    }

    // =========================
    // UPLOAD IMAGE TO BLOB
    // =========================

    const ext = originalName.split(".").pop() || "jpg"

    const blobFileName = `certificates/${nameWithoutExt}.${ext}`

    const blob = await put(blobFileName, file, {
  access: "public",
  token: process.env.BLOB_READ_WRITE_TOKEN,
});

    // =========================
    // SAVE TO DATABASE
    // =========================

    const { error: insertError } = await supabase
      .from("certificates")
      .insert({
        enrollment_number: enrollmentNumber,
        certificate_image_url: blob.url,
      })

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to save certificate record: " + insertError.message },
        { status: 500 }
      )
    }

    // =========================
    // SUCCESS RESPONSE
    // =========================

    return NextResponse.json({
      success: true,
      enrollment_number: enrollmentNumber,
      image_url: blob.url,
    })

  } catch (error) {
    console.error("Upload error:", error)

    return NextResponse.json(
      { error: "An unexpected error occurred during upload" },
      { status: 500 }
    )
  }
}