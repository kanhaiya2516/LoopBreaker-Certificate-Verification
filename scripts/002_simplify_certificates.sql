-- Drop the old complex certificates table
DROP TABLE IF EXISTS public.certificates;

-- Create simplified certificates table (enrollment number + image only)
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_number TEXT UNIQUE NOT NULL,
  certificate_image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read certificates (public verification)
CREATE POLICY "Allow public read access to certificates"
  ON public.certificates
  FOR SELECT
  USING (true);

-- Create index for fast lookup by enrollment_number
CREATE INDEX IF NOT EXISTS idx_certificates_enrollment_number ON public.certificates (enrollment_number);

-- Seed with sample data (using the Upflairs certificate image provided by user)
INSERT INTO public.certificates (enrollment_number, certificate_image_url)
VALUES
  ('UF/0625/6678', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-24%20at%205.51.54%20PM-M2tAPEfMbFOhlKhoIaMJz9rKq8wnXG.jpeg'),
  ('UF/0625/6679', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-24%20at%205.51.54%20PM-M2tAPEfMbFOhlKhoIaMJz9rKq8wnXG.jpeg'),
  ('UF/0625/6680', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202026-02-24%20at%205.51.54%20PM-M2tAPEfMbFOhlKhoIaMJz9rKq8wnXG.jpeg')
ON CONFLICT (enrollment_number) DO NOTHING;
