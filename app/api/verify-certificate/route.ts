import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const enrollmentNumber = searchParams.get("enrollment")

  if (!enrollmentNumber || enrollmentNumber.trim() === "") {
    return NextResponse.json(
      { error: "Enrollment number is required" },
      { status: 400 }
    )
  }

  const sanitized = enrollmentNumber.trim().toUpperCase()

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("certificates")
      .select("enrollment_number, certificate_image_url")
      .eq("enrollment_number", sanitized)
      .single()

    if (error || !data) {
      return NextResponse.json(
        {
          found: false,
          message:
            "No certificate found with this enrollment number. Please check and try again.",
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      found: true,
      certificate: {
        enrollment_number: data.enrollment_number,
        certificate_image_url: data.certificate_image_url,
      },
    })
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again later." },
      { status: 500 }
    )
  }
}
