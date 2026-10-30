-- GROUP BY CREATES GROUP OF ROWS
-- WHERE -.



select 
	u.name author_NAME,
	COUNT(P.ID) TOTAL_POSTS,
	SUM(P.VIEWS) TOTAL_VIEWS
from USERS U
LEFT join POSTS P
	on U.ID = P.user_id 
group by U.ID, U.NAME
having COUNT(P.ID) > 0
order by total_posts DESC;