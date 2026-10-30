-- COUNT UNIQUE VALUES

select 
	T.NAME as TAG_NAME,
	COUNT(DISTINCT P.ID) as TOTAL_UNIQUE_POSTS
from TAGS T
left join POST_TAGS PT
	on T.ID = PT.TAG_ID
left join posts p 
	on P.ID = PT.post_id
group by T.NAME
order by total_unique_posts ;