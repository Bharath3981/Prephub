


select NAME, PRICE, STOCK, SKU from basics.products p where P.sku  = 'ELEC-KEYB-003';

update basics.products p set "name" = 'Laptop stand' where p.sku = 'ELEC-KEYB-003';

update basics.products p set stock = 30 where p.sku = 'ELEC-KEYB-003';



select * from basics.products p ;