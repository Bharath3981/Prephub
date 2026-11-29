-- Data migration for existing databases: MEMBER may open the admin console and look at content.
-- On a new database the permission table is still empty here; the seed connects the same keys afterwards.
UPDATE "Role"
SET "description" = 'Signed up with Google; can look at content in the admin console, cannot change anything',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "name" = 'MEMBER';

INSERT INTO "_PermissionToRole" ("A", "B")
SELECT p."id", r."id"
FROM "Permission" p CROSS JOIN "Role" r
WHERE r."name" = 'MEMBER'
  AND p."key" IN ('admin.access', 'category.view', 'section.view', 'entry.view', 'tag.view')
ON CONFLICT DO NOTHING;
