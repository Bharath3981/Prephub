select NAME, CATEGORY, PRICE from basics.products
order by NAME asc limit 10;

select NAME, CATEGORY, PRICE from basics.products
order by NAME asc limit 5 offset 5;   