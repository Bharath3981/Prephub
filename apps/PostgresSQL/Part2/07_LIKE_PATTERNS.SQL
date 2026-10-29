--- LIKE -CAS SENSTITIVE PATTERN MATCH
-- ILIKE CASE INSENSITIVE PATTERN MATCH
-- % MEAN SANY not of CHARS
-- _EAXTLY ONE CHARACTER

select NAME, CATEGORY, PRICE from BASICS.products 
where NAME like '%Headphone%';


select NAME, CATEGORY, PRICE from BASICS.products 
where NAME Ilike '%HEADPHONES%';


select NAME, CATEGORY, PRICE from BASICS.products 
where NAME Ilike '%HEADPHONES%';


select * from basics.products p ;