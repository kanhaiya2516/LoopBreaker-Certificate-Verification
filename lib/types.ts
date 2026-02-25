export interface Certificate {
  enrollment_number: string
  certificate_image_url: string
}

export interface VerificationResponse {
  found: boolean
  certificate?: Certificate
  message?: string
  error?: string
}
