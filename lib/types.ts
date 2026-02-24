export interface Certificate {
  certificate_id: string
  student_name: string
  course_name: string
  issue_date: string
  expiry_date: string | null
  grade: string | null
  instructor_name: string | null
  status: "active" | "expired" | "revoked"
}

export interface VerificationResponse {
  valid: boolean
  certificate?: Certificate
  message?: string
  error?: string
}
