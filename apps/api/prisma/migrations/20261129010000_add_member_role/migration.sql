-- Data migration: the role given to accounts created by "Log in with Google". It has no permissions.
INSERT INTO "Role" ("id", "name", "description", "isSystem", "createdAt", "updatedAt")
VALUES (gen_random_uuid()::text, 'MEMBER', 'Signed up with Google; no permissions', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;
