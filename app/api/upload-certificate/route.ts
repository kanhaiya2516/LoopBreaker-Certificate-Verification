import { put } from "@vercel/blob"
import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const enrollmentNumber = formData.get("enrollment_number") as string

    if (!file) {
      return NextResponse.json(
        { error: "Certificate image is required" },
        { status: 400 }
      )
    }

    if (!enrollmentNumber || enrollmentNumber.trim() === "") {
      return NextResponse.json(
        { error: "Enrollment number is required" },
        { status: 400 }
      )
    }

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

    const sanitizedEnrollment = enrollmentNumber.trim().toUpperCase()

    // Check if enrollment number already exists
    const supabase = await createClient()
    const { data: existing } = await supabase
      .from("certificates")
      .select("enrollment_number")
      .eq("enrollment_number", sanitizedEnrollment)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: "A certificate with this enrollment number already exists" },
        { status: 409 }
      )
    }

    // Upload image to Vercel Blob
    const ext = file.name.split(".").pop() || "jpg"
    const fileName = `certificates/${sanitizedEnrollment.replace(/\//g, "-")}.${ext}`

    const blob = await put(fileName, file, {
      access: "public",
    })

    // Insert record into Supabase
    const { error: insertError } = await supabase
      .from("certificates")
      .insert({
        enrollment_number: sanitizedEnrollment,
        certificate_image_url: blob.url,
      })

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to save certificate record: " + insertError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      enrollment_number: sanitizedEnrollment,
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
