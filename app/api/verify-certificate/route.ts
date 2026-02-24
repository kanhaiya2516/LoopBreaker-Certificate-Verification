import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const certificateId = searchParams.get("id")

  if (!certificateId || certificateId.trim() === "") {
    return NextResponse.json(
      { error: "Certificate ID is required" },
      { status: 400 }
    )
  }

  const sanitizedId = certificateId.trim().toUpperCase()

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("certificate_id", sanitizedId)
      .single()

    if (error || !data) {
      return NextResponse.json(
        {
          valid: false,
          message: "No certificate found with this ID. Please check the ID and try again.",
        },
        { status: 404 }
      )
    }

    const isExpired =
      data.status === "expired" ||
      (data.expiry_date && new Date(data.expiry_date) < new Date())

    const isRevoked = data.status === "revoked"

    return NextResponse.json({
      valid: !isExpired && !isRevoked,
      certificate: {
        certificate_id: data.certificate_id,
        student_name: data.student_name,
        course_name: data.course_name,
        issue_date: data.issue_date,
        expiry_date: data.expiry_date,
        grade: data.grade,
        instructor_name: data.instructor_name,
        status: isExpired ? "expired" : data.status,
      },
    })
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again later." },
      { status: 500 }
    )
  }
}
