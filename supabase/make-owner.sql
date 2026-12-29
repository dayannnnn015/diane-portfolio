-- Run this after you create your user under Authentication, Users.
-- Replace the email with yours, then press Run. It should show one row.

delete from private.owners;

insert into private.owners (user_id)
select id from auth.users where lower(email) = lower('YOUR_EMAIL_HERE')
returning user_id;
