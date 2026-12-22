CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  letters TEXT := '';
  digits TEXT := '';
  result TEXT;
  i INT;
  alphabet TEXT := 'abcdefghijklmnopqrstuvwxyz';
BEGIN
  LOOP
    letters := '';
    digits := '';
    FOR i IN 1..4 LOOP
      letters := letters || substr(alphabet, floor(random() * 26 + 1)::int, 1);
    END LOOP;
    FOR i IN 1..5 LOOP
      digits := digits || floor(random() * 10)::int::text;
    END LOOP;
    result := letters || '-' || digits;
    
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = result);
  END LOOP;
  
  RETURN result;
END;
$$;