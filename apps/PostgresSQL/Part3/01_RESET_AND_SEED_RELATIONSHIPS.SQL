

drop table if exists POST_TAGS;
drop table if exists COMMENTS;
drop table if exists POSTS;
drop table if exists TAGS;
drop table if exists USERS;

CREATE table USERS (
ID UUID primary key default GEN_RANDOM_UUID(),
NAME TEXT not NULL
);

create table POSTS (
	ID UUID primary key default GEN_RANDOM_UUID(),
	USER_ID UUID not null references USERS(ID),
	TITLE TEXT not null,
	STATUS TEXT not null default 'DRAFT',
	check (STATUS in ('DRAFT', 'PUBLISHED')),
	VIEWS INTEGER not null default 0 check (VIEWS >= 0)
);


create table COMMENTS (
	ID UUID primary key default GEN_RANDOM_UUID(),
	POST_ID UUID not null references POSTS(ID),
	BODY TEXT not NULL
);

create table TAGS (
	ID UUID primary key default GEN_RANDOM_UUID(),
	NAME TEXT not null unique
);

create table POST_TAGS (
	POST_ID UUID not null references POSTS(ID),
	TAG_ID UUID not null references TAGS(ID),
	
	primary key (POST_ID, TAG_ID)
);



