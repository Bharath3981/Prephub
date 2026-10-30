select 
	P.TITLE as POST_TITLE,
	P.STATUS,
	P.views,
	U.NAME as USER_NAME,
	C.BODY as comment
from POSTS P
INNER join USERS U
	on P.user_id  = U.id 
left join "comments" c 
	on C.post_id = P.id ;