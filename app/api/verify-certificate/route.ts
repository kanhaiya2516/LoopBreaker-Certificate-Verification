import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const enrollmentNumber = searchParams.get("enrollment")

    if (!enrollmentNumber || enrollmentNumber.trim() === "") {
      return NextResponse.json(
        { error: "Enrollment number is required" },
        { status: 400 }
      )
    }

    const sanitized = enrollmentNumber.trim().toUpperCase()

    console.log("Searching for:", sanitized)

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("enrollment_number", sanitized)
      .maybeSingle()   // ✅ FIXED

    if (error) {
      console.error("Supabase error:", error)

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    if (!data) {
      return NextResponse.json(
        {
          found: false,
          message: "Certificate not found"
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      found: true,
      certificate: data
    })

  } catch (err: any) {
    console.error("SERVER ERROR:", err)

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    )
  }
}