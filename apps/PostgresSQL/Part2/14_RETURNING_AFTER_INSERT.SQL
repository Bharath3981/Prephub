-- RETURNING USUALLY RETURNS BACK THE ROWS IMMEDIATELY AFTER INSERT UPDATE OR DELETE

insert into basics.products  ( NAME, CATEGORY, PRICE, STOCK, SKU, DESCRIPTION)
values ('Web camera', 'Electronics', 456.55, 52, 'SKU_WEBCAM_001', 'Webcam camera and stand')
returning id, name, category, price, stock, create_at;


update basics.products p set sku = 'BCK_PCK-002' where ID = '12c867a7-226a-4311-8fff-64696692bed7'
returning NAME, CATEGORY, SKU;


select * from basics.products p ;