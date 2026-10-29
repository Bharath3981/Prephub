-- foreigh key is column that points to the primary key of anothere table

-- users.id - parent key
-- posts.user_id -- foreign key
-- every post you will create must belongs to an existin user.

select ID, NAME from USERS;

select * from POSTS;