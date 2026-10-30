select P.ID, P.TITLE as POST_TITLE, C.BODY, C.post_id  as COMMENT_BODY
from posts p left join "comments" c 
on P.ID = C.post_id ;