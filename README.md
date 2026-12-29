# Diane Kaye Ancheta, portfolio

A React site with a public view and one private owner page. Content and files live in Supabase, so adding a project never needs a code change.

## See it on your computer

Install Node.js 22 or newer, open a terminal in this folder, then run:

```
npm install
npm run dev
```

It starts in demo mode with sample content. Add `#/owner-door` to the end of the address to see the editor.

## 1. Set up Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/setup.sql`, and run it.
3. Under **Authentication**, open the sign in settings and turn off new user sign ups.
4. Under **Authentication, Users**, add one user with your email and a long password. Mark the email as confirmed.
5. Open `supabase/make-owner.sql`, replace the email with yours, and run it in the SQL Editor. It must return one row.
6. Copy the project URL and the **publishable** key into `src/config.js`.

Never use the secret or `service_role` key in this project. Anyone who has it can bypass every rule.

## 2. Publish on GitHub

1. Create a repository whose main branch is `main`, and push everything in this folder. Include the hidden `.github` folder and `package-lock.json`. Leave out `node_modules`.
2. In the repository, open **Settings, Pages** and set the source to **GitHub Actions**.
3. Open the **Actions** tab. If the first run failed because Pages was not on yet, run **Publish site** again.

Every later push to `main` publishes the site again.

## 3. Add your content

Open `your-site/#/owner-door` and sign in. Headings, buttons and other small text are under **Site text**. You can change the words `owner-door` in `src/config.js`.

The code on GitHub shows that address if the repository is public. That is fine. Your password and the database rules protect the site, not the hidden address.

Everything you upload is public, including files used by a hidden project if someone has their direct link. Leave your home address and phone number off the resume.

## Change colors

Pick the site's main theme on the owner page under Preferences. Visitors see it first. They can try other colors and fonts with the palette button, which only changes their own view. To add a new one, copy a block in `src/themes.js`.
