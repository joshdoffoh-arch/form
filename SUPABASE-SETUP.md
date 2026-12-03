# Connect FORM to Supabase: step by step

About 10 minutes. Do it on your laptop. You'll copy **two things** at the end and send them to me.

> Supabase sometimes moves buttons around. If a label below doesn't match exactly, look for the closest one. The **left sidebar** and the **gear icon at the bottom left** are always the main places.

---

## Part 1: Make an account and a project

1. Go to **https://supabase.com** and click **Start your project** (green button, top right).
2. Sign up. **Continue with GitHub** or email both work.
3. If it asks you to create an **organization**, pick:
   - **Name:** anything (e.g. your name)
   - **Type:** Personal
   - **Plan:** **Free**

   Then click **Create organization**.
4. You'll land on **Create a new project**. Fill in:
   - **Project name:** `form`
   - **Database password:** click **Generate a password**, then copy it into your Notes app. You won't need it for FORM, but keep it safe.
   - **Region:** the one closest to you (e.g. *West EU (London)* or *East US*).

   Click **Create new project**.
5. Wait about 1–2 minutes while it says "Setting up project". When it's done you'll see the project home page with a **left sidebar** of icons.

---

## Part 2: Make the table where FORM saves your data

6. In the **left sidebar**, click **SQL Editor** (the icon that looks like `>_`).
7. Click **+ New query** (or just click into the empty editor that opens).
8. Paste this whole block:

```sql
create table public.form_data (
  user_id    uuid primary key references auth.users on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.form_data enable row level security;

create policy "Each user can only see and change their own data"
  on public.form_data for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

Then run this one line too (newer projects need it, so signed-in users can save their data):

```sql
grant select, insert, update, delete on public.form_data to authenticated;
```

9. Click **Run** (bottom right of the editor), or press **⌘ + Enter**.
10. At the bottom it should say **Success. No rows returned**. ✅
11. **Check it worked:** in the left sidebar click **Table Editor** (the grid icon). You should see a table called **form_data**, marked as **RLS enabled**. That means each person can only ever see their own data.

---

## Part 3: Check email sign-in (usually already right)

12. Left sidebar → **Authentication** (the person/key icon).
13. In the Authentication menu, click **Sign In / Providers**.
14. Click **Email**. Make sure:
    - **Enable Email provider** is **on**
    - **Confirm email** is **on**, so new accounts have to verify their email

    If you changed anything, click **Save**.
15. **Phone:** leave it **off** for now. Phone sign-in needs a paid texting service (Twilio etc.). Email works without it.
16. **2-step verification:** nothing to do. Authenticator-app 2-step is **on by default and free**.

---

## Part 4: Tell Supabase where FORM lives

17. Still in **Authentication**, click **URL Configuration**.
18. **Site URL:** replace what's there with
    `https://euphonious-hamster-a504d3.netlify.app`

    Then click **Save**.
19. **Redirect URLs:** click **Add URL**, paste the same address
    `https://euphonious-hamster-a504d3.netlify.app`

    Then click **Save URLs**.

    *Why:* the "confirm your email" and "reset your password" links send people back here.

---

## Part 5: Copy the two things FORM needs

**Easiest way:** at the **top of the project page**, click **Connect**. A window opens showing your **Project URL** and your **key**.

**Or the long way:**
20. Click the **gear icon (Project Settings)** at the **bottom of the left sidebar**.
21. **Project URL:** click **Data API** in the settings menu. Copy the **Project URL**. It looks like
    `https://abcdefghijklmnop.supabase.co`
22. **Key:** click **API Keys** in the settings menu. Copy the **Publishable key**. It starts with
    `sb_publishable_...`
    - If you only see an **anon / public** key (older projects), that one works too.
    - ❌ **Never** copy the **Secret key** or **service_role** key. Those must never go in an app.

---

## Part 6: Send them to me

Send me:
1. the **Project URL**
2. the **Publishable key**

Both are **safe to share and safe to put in the app**. The publishable key is designed to be public, and your data is protected by the rule from Part 2.

I'll paste them in. Then you drag the `form` folder onto Netlify → **Deploys**, open FORM, and you'll see **Sign in / Create account**.

---

### What you'll have
- **Sign up / sign in:** with **email + password** (phone can be added later)
- **Email confirmation:** for new accounts
- **Forgot password?:** sends a reset link by email
- **Optional 2-step verification:** with an authenticator app (Profile → 2-step verification)
- **Sync:** your data is saved to your account, so it's on any phone you sign in on

---

## Part 7 (optional): Teammates & leaderboard

In **SQL Editor → + New query**, paste this whole block and click **Run**. It should say **Success. No rows returned**.

```sql
create table if not exists public.form_public (
  user_id     uuid primary key references auth.users on delete cascade,
  code        text unique not null,
  name        text, position text, color text,
  week_score  int default 0, streak int default 0, sessions_wk int default 0, recovery_wk int default 0,
  updated_at  timestamptz default now()
);
create table if not exists public.form_friends (
  user_id   uuid references auth.users on delete cascade,
  friend_id uuid references auth.users on delete cascade,
  primary key (user_id, friend_id)
);
alter table public.form_public  enable row level security;
alter table public.form_friends enable row level security;

create policy "See me and my teammates" on public.form_public for select
  using (auth.uid() = user_id or user_id in (select friend_id from public.form_friends where user_id = auth.uid()));
create policy "Add my own card"    on public.form_public for insert with check (auth.uid() = user_id);
create policy "Update my own card" on public.form_public for update using (auth.uid() = user_id);
create policy "See my teammate links" on public.form_friends for select using (auth.uid() = user_id);

grant select, insert, update on public.form_public  to authenticated;
grant select                 on public.form_friends to authenticated;

create or replace function public.add_teammate(friend_code text) returns text
language plpgsql security definer set search_path = public as $$
declare fid uuid;
begin
  select user_id into fid from form_public where code = upper(friend_code);
  if fid is null then return 'not_found'; end if;
  if fid = auth.uid() then return 'self'; end if;
  insert into form_friends values (auth.uid(), fid) on conflict do nothing;
  insert into form_friends values (fid, auth.uid()) on conflict do nothing;
  return 'ok';
end $$;

create or replace function public.remove_teammate(fid uuid) returns void
language sql security definer set search_path = public as $$
  delete from form_friends where (user_id = auth.uid() and friend_id = fid) or (user_id = fid and friend_id = auth.uid());
$$;

revoke execute on function public.add_teammate(text)    from public, anon;
revoke execute on function public.remove_teammate(uuid) from public, anon;
grant  execute on function public.add_teammate(text)    to authenticated;
grant  execute on function public.remove_teammate(uuid) to authenticated;
```

Only your name, position, colour, weekly score, streak and session/recovery counts are shared, and only with teammates who have your code. Your logs, notes and email stay private.
