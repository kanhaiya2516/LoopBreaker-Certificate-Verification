import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {

  const { searchParams } = new URL(request.url)
  const enrollment = searchParams.get("enrollment")
  const action = searchParams.get("action") // download | print

  if (!enrollment) {
    return NextResponse.json(
      { error: "Enrollment number required" },
      { status: 400 }
    )
  }

  const sanitized = enrollment.trim().toUpperCase()

  try {

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("certificates")
      .select("enrollment_number, certificate_image_url")
      .eq("enrollment_number", sanitized)
      .single()

    if (error || !data) {
      return new NextResponse("Certificate not found", { status: 404 })
    }

    const fileName = `Certificate-${data.enrollment_number}.jpg`

    // ================================
    // PRINT MODE
    // ================================
    if (action === "print") {

      const html = `
<!DOCTYPE html>
<html>
<head>
<title>Print Certificate</title>

<style>

body{
margin:0;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
background:white;
}

img{
max-width:100%;
max-height:100%;
}

</style>

</head>

<body>

<img src="${data.certificate_image_url}" />

<script>
window.onload = function(){
window.print()
}
</script>

</body>
</html>
`

      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html",
        },
      })
    }

    // ================================
    // DOWNLOAD MODE
    // ================================
    const imageResponse = await fetch(data.certificate_image_url)
    const imageBuffer = await imageResponse.arrayBuffer()

    return new NextResponse(imageBuffer, {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    })

  } catch (err) {
    return new NextResponse("Server error", { status: 500 })
  }
}