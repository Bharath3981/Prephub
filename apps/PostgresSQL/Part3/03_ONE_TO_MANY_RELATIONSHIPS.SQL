
-- one parent row can have many child rows

-- one user can write many posts

-- but one post will always belongs to one user only


--users -- parent tabl
-- posts - child table

-- posts.user_id -> user.id

-- user.id is the original user id
-- posts.user_id stores that original userId insid the post table.


select USERS.NAME as AUTHOR_NAME, POSTS.TITLE as POST_TITLE,
POSTS.STATUS as STATUS from USERS inner join posts
on USERS.ID = POSTS.user_id
order by USERS.NAME, POSTS.TITLE;