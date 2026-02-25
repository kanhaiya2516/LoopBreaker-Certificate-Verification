-- Add INSERT policy so the upload API can add certificates
-- Using service role or anon key for server-side inserts
CREATE POLICY "Allow insert access to certificates"
  ON public.certificates
  FOR INSERT
  WITH CHECK (true);

-- Also allow delete for admin cleanup
CREATE POLICY "Allow delete access to certificates"
  ON public.certificates
  FOR DELETE
  USING (true);
