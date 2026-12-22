CREATE TABLE public.staff_pins (
  pin text PRIMARY KEY,
  display_name text NOT NULL,
  allowed_location text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.staff_pins TO service_role;
ALTER TABLE public.staff_pins ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ADD COLUMN allowed_location text;