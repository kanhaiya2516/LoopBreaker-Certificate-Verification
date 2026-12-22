"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function AdminLoginPage() {

  const router = useRouter()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin() {

    setLoading(true)
    setError("")

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
      setLoading(false)
      return
    }

    router.push("/admin/upload")
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 px-4">

      <Card className="w-full max-w-sm">

        <CardContent className="p-6 flex flex-col gap-4 min-h-[380px]">

          {/* Top Content with equal spacing */}
          <div className="flex flex-col gap-4">

            <h2 className="text-xl font-bold text-center text-black">
              Admin Login
            </h2>

            <Input
              placeholder="Username"
              value={username}
              onChange={(e)=>setUsername(e.target.value)}
            />

            <Input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
            />

            {error && (
              <p className="text-red-500 text-sm text-center">
                {error}
              </p>
            )}

            <Button
              onClick={handleLogin}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

          </div>


          {/* Verify button pushed to bottom */}
          <div className="mt-auto flex justify-center pt-4">

            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Verify Page
              </Button>
            </Link>

          </div>

        </CardContent>

      </Card>

    </main>
  )
}