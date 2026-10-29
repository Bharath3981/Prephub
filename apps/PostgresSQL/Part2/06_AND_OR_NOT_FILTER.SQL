select NAME, CATEGORY, PRICE from basics.products where CATEGORY = 'Electronics' and PRICE >= 1000;


select NAME, CATEGORY, PRICE from BASICS.PRODUCTS where CATEGORY = 'Electronics' or CATEGORY = 'Home';

select NAME, CATEGORY, PRICE from BASICS.PRODUCTS where CATEGORY != 'Stationery';

select NAME, CATEGORY, PRICE from BASICS.PRODUCTS where not CATEGORY = 'Stationery';

select NAME, CATEGORY, PRICE, STOCK from BASICS.PRODUCTS where (CATEGORY = 'Electronics' or CATEGORY = 'Home')
and STOCK > 5;

select NAME, PRICE, STOCK, IS_ACTIVE from BASICS.products p where p.is_active = true and 
(PRICE < 1000 or STOCK >= 100);

select * from basics.products p;