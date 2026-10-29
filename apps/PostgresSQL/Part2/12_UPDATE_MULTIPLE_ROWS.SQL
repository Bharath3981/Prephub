

select NAME, CATEGORY, PRICE, IS_ACTIVE
from basics.products p 
where CATEGORY = 'Electronics';

update basics.products p 
set price = round(price * 1.10)
where p.category = 'Electronics';

--update basics.products p 
--set is_active = false where STOCK = 0;

--update basics.products p 
--set is_active = TRUE where STOCK > 0;

update basics.products p set is_active = (STOCK > 0) where p.is_active = false OR P.stock = 0;


select * from basics.products p ;