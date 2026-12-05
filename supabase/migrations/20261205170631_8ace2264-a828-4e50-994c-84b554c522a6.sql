DROP POLICY IF EXISTS "Visitors read module outline" ON public.course_modules;
REVOKE SELECT ON public.course_modules FROM anon;