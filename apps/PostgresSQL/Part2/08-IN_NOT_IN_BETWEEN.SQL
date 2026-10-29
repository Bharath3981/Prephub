-- IN VALUE MUST MATHC ONE ITEM FROM THE LIST
-- NOT IN  VALU MUST NOT MATCH ANY TITERM FORM THE LIST
-- BETWEEN VALUE MUST BE INSIDE A RANGE


select NAME, CATEGORY, PRICE from BASICS.products
where CATEGORY in ('Electronics', 'Home');

select NAME, CATEGORY, PRICE from BASICS.products
where CATEGORY not in ('Electronics', 'Home');


select NAME, CATEGORY, PRICE from BASICS.products
where PRICE between 500 and 2000;


select NAME, CATEGORY, PRICE, STOCK from BASICS.products
WHERE CATEGORY in ('Electronics', 'Home') and PRICE between 500 and 2000;