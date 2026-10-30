select 
	P.TITLE as POST_TITLE,
	T.NAME as TAG_NAME
from POSTS P
inner join post_tags pt 
on P.ID = PT.post_id 
inner join TAGS T
on PT.tag_id = T.ID;