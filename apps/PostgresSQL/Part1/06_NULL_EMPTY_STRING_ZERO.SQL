CREATE TABLE BASICS.VALUE_EXAMPLES (
    ID SERIAL PRIMARY KEY,
    NICKNAME TEXT,
    BIO TEXT,
    SCORE INTEGER
);

INSERT INTO BASICS.VALUE_EXAMPLES (
    NICKNAME, BIO, SCORE
)
values (
    null, 'learning posgres', 10
),(
    '', 'empty nick name', 20
),
(
    'sangam', '', 0
),
(
    'john', null, null
);

select * from BASICS.VALUE_EXAMPLES;

SELECT * FROM BASICS.value_examples WHERE nickname IS NULL;

SELECT * FROM BASICS.value_examples WHERE NICKNAME = '';

SELECT * FROM BASICS.value_examples WHERE nickname IS NOT NULL AND nickname != '';