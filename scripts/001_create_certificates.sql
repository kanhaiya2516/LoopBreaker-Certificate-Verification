-- Create certificates table
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  course_name TEXT NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  grade TEXT,
  instructor_name TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read certificates (public verification)
CREATE POLICY "Allow public read access to certificates"
  ON public.certificates
  FOR SELECT
  USING (true);

-- Create index for fast lookup by certificate_id
CREATE INDEX IF NOT EXISTS idx_certificates_certificate_id ON public.certificates (certificate_id);

-- Seed with sample data
INSERT INTO public.certificates (certificate_id, student_name, course_name, issue_date, expiry_date, grade, instructor_name, status)
VALUES
  ('CERT-2024-001', 'Aarav Sharma', 'Full Stack Web Development', '2024-06-15', '2027-06-15', 'A+', 'Dr. Priya Mehta', 'active'),
  ('CERT-2024-002', 'Sneha Patel', 'Data Science & Machine Learning', '2024-08-20', '2027-08-20', 'A', 'Prof. Rajesh Kumar', 'active'),
  ('CERT-2024-003', 'Rohan Gupta', 'Cloud Computing & DevOps', '2024-03-10', '2027-03-10', 'B+', 'Dr. Anita Verma', 'active'),
  ('CERT-2024-004', 'Priya Singh', 'UI/UX Design Masterclass', '2023-11-05', '2026-11-05', 'A', 'Prof. Suresh Nair', 'active'),
  ('CERT-2024-005', 'Arjun Reddy', 'Cybersecurity Fundamentals', '2024-01-18', NULL, 'A+', 'Dr. Kavita Rao', 'active'),
  ('CERT-2023-099', 'Meera Joshi', 'Python Programming', '2022-05-10', '2024-05-10', 'B', 'Prof. Amit Desai', 'expired')
ON CONFLICT (certificate_id) DO NOTHING;
