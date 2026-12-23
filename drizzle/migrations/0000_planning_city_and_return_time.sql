ALTER TABLE public.employees ADD COLUMN return_time time NULL;
ALTER TABLE public.employees ADD COLUMN city text NULL CONSTRAINT employees_city_check CHECK (city IN ('kerman','bardsir'));
ALTER TABLE public.drivers ADD COLUMN city text NULL CONSTRAINT drivers_city_check CHECK (city IN ('kerman','bardsir'));
COMMENT ON COLUMN public.employees.return_time IS 'Afternoon departure time for this employee; NULL = company default';
COMMENT ON COLUMN public.employees.city IS 'Manual city override; NULL = detected from home location';
COMMENT ON COLUMN public.drivers.city IS 'Manual city override; NULL = detected from start location';