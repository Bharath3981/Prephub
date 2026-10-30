select 
	TITLE, STATUS, views
from posts p 
where views > ( select AVG(VIEWS) from POSTS);


select AVG(VIEWS) from POSTS;