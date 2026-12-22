import { NextResponse } from "next/server"

export async function POST(req: Request) {

  const { username, password } = await req.json()

  if (
    username === "admin" &&
    password === "123456"
  ) {

    const response = NextResponse.json({
      success: true
    })

    response.cookies.set(
      "admin-session",
      "logged-in",
      {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 30
      }
    )

    return response
  }

  return NextResponse.json(
    { error: "Invalid username or password" },
    { status: 401 }
  )
}