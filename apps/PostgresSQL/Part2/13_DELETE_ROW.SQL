

INSERT INTO basics.products (name, category, price, stock, sku, create_at) VALUES
('Test Pen',      'Stationery', 10.00, 100, 'DUP-001', '2026-10-01 09:00'),
('Test Pen',      'Stationery', 10.00,  90, 'DUP-002', '2026-10-02 09:00'),
('Test Pen',      'Stationery', 12.00,  80, 'DUP-003', '2026-10-03 09:00'),
('Test Notebook', 'Stationery', 45.00,  50, 'DUP-004', '2026-10-01 10:00'),
('Test Notebook', 'Stationery', 45.00,  40, 'DUP-005', '2026-10-04 10:00'),
('Test Marker',   'Stationery', 25.00,  60, 'DUP-006', '2026-10-01 11:00'),
('Test Eraser',   'Stationery',  5.00, 200, 'DUP-007', '2026-10-02 12:00'),
('Test Eraser',   'Stationery',  5.00, 150, 'DUP-008', '2026-10-05 12:00'),
('Test Ruler',    'Stationery', 30.00,  70, 'DUP-009', '2026-10-01 13:00');

select * from basics.products  where SKU like 'DUP%';

delete from basics.products  where SKU like 'DUP%';


select * from basics.products p ;