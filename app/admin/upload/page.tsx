import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import AdminUploadClient from "./upload-client"

export default async function UploadPage() {

  // ✅ cookies() must be awaited in Next.js 15+
  const cookieStore = await cookies()

  // ✅ now get works
  const session = cookieStore.get("admin-session")

  // ✅ if no session → redirect to login
  if (!session) {
    redirect("/admin/login")
  }

  // ✅ if session exists → show upload page
  return <AdminUploadClient />
}