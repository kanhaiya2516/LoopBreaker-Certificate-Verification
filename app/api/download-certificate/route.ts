import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const enrollment = searchParams.get("enrollment")

  if (!enrollment) {
    return NextResponse.json(
      { error: "Enrollment number is required" },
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

    // Return an HTML page that displays the certificate image with the desired tab title
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate-download</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #0f172a;
      font-family: system-ui, -apple-system, sans-serif;
      padding: 24px;
    }
    .container {
      max-width: 900px;
      width: 100%;
      text-align: center;
    }
    .header {
      color: #e2e8f0;
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .enrollment {
      color: #94a3b8;
      font-size: 14px;
      font-family: monospace;
      margin-bottom: 20px;
    }
    img {
      width: 100%;
      height: auto;
      border-radius: 12px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
    }
    .actions {
      margin-top: 20px;
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      border: none;
      transition: opacity 0.2s;
    }
    .btn:hover { opacity: 0.85; }
    .btn-primary {
      background: #3b82f6;
      color: #fff;
    }
    .btn-secondary {
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
    }
  </style>
</head>
<body>
  <div class="container">
    <p class="header">Certificate of Completion</p>
    <p class="enrollment">Enrollment No: ${data.enrollment_number}</p>
    <img src="${data.certificate_image_url}" alt="Certificate for ${data.enrollment_number}" />
    <div class="actions">
      <a class="btn btn-primary" href="${data.certificate_image_url}" download="Certificate-${data.enrollment_number}.jpg">
        Download Image
      </a>
      <button class="btn btn-secondary" onclick="window.print()">
        Print Certificate
      </button>
    </div>
  </div>
</body>
</html>`

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    })
  } catch {
    return new NextResponse("Server error", { status: 500 })
  }
}
