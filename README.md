# SpeakUp

A responsive English-learning website starter built with React, Vite, and Supabase.

## Included
- Responsive landing page with animations and reduced-motion support
- Lesson browsing, search, and category filters
- Lesson detail pages and completion tracking
- Email/password sign-up and sign-in
- Admin lesson creation, editing, publishing, and deletion
- Supabase Row Level Security policies for user data and admin actions

## 1. Install

Install Node.js (LTS) from https://nodejs.org, then open a terminal in this folder:

```bash
npm install
```

## 2. Create the database

1. Create a project at https://supabase.com.
2. Open SQL Editor in your Supabase project.
3. Run the complete contents of `supabase/schema.sql`.

## 3. Configure Supabase

1. In Supabase, open Project Settings → API.
2. Copy the Project URL and anon/public key.
3. Copy `.env.example` to a new file named `.env`.
4. Put the values into `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put a Supabase service-role key in this frontend project.

## 4. Run locally

```bash
npm run dev
```

Open the local address Vite prints, usually http://localhost:5173.

## 5. Make your account an admin

1. Sign up on your website.
2. In Supabase → Authentication → Users, copy your user UUID.
3. In SQL Editor, run this statement with your UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR-USER-UUID';
```

Refresh the website. The Admin button will appear.

## 6. Deploy to Vercel

1. Push this project folder to your GitHub repository.
2. In Vercel, import the repository.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Project Settings → Environment Variables.
4. Deploy.

Vercel automatically rebuilds the site after new commits are pushed to GitHub.

## Important

Without Supabase credentials, the website runs in demo browsing mode. Accounts, saved progress, and shared admin content require Supabase configuration. Do not publish the Supabase service-role key or passwords.
