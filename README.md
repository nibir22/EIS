# Naboskab
Naboskab simple prototype

## Run locally from VS Code

Open this EIS folder and use **Terminal → Run Build Task → Run Naboskab locally** (⌘⇧B on Mac). The task opens Home in your browser and prints the folder and URL it serves. Home is titled **Community tool library** and includes **Availability calendar** and **My loans**.

The same launcher works from a terminal in the repo:

```sh
python3 serve.py --open
```

The launcher serves the directory containing `serve.py` on loopback, with fresh copies of the files on reload. Stop it with **Control+C**. If port 8000 already serves another app, use `python3 serve.py --port 8001 --open`. Each port has its own browser storage.

## Try a local loan with two residents
1. Open **Calendar** from Home. Choose a tool and verify your mock residency with the invitation shown for your home community. Clara’s default Dalum Have code is `NABO-DEMO`.
2. Select pickup and return dates, read the agreement and reserve for free. For an immediate pickup, choose today as the start date. In **My loans → Borrowing**, add a pickup photo and confirm pickup.
3. Message the lender or request an extension. In **Profile → Switch demo resident**, choose the lender. Open **Messages** to reply or **My loans → Lending** to decide the request. Switch back to the borrower to see the response.
4. Return the tool with an after photo. **Loan history** retains the terms and both photos. A damage report with a requested amount goes to the pickup community’s demo fund. A verified resident of that community can simulate an association decision in **My loans → Damage fund**.

The mock has 72 listings in six housing communities. It stores resident activity and resized images in the browser. Tabs on the same origin share the catalog and conversations. Each tab can act as a different demo resident. Membership checks, proximity estimates and pooled funds use fictional data. Reminders run in-app.

## Feature locations

| ID | Where to try it |
| --- | --- |
| FI1 | Home or Browse → search by name, description, area or lender |
| FI2 | Calendar → choose a tool and move between months to inspect availability |
| FI3 | Messages → choose a resident, send, then switch to the recipient to reply |
| FI4 | My loans → Loan history → completed borrowings and lendings |
| FI5 | My loans → Borrowing → upload condition photos at pickup and return |
| FI6 | Browse → combine category, purpose and availability filters |
| FI7 | Calendar → choose a period and reserve it. Overlapping bookings are rejected |
| FI8 | Home or My loans → Reminders for approaching and overdue returns |
| FI9 | Borrowing → request an extension. Lending → approve or decline |
| FI10 | Share a tool → offer help. A listing links to its lender’s skills and conversation |
| FI11 | Calendar and loan agreements show DKK 0 |
| FI12 | At return, enter damage and requested compensation. Damage fund shows the claim, decision and pooled balance |
| FI13 | Accept the terms at reservation. Borrowing and Loan history retain the dated agreement |
| FI14 | Profile or the calendar → verify the invitation for the selected association |
| FI15 | Residents → create or visit a profile. Profile → edit details or switch resident |
| FI16 | Home → nearby available tools. Browse → community map, radius and nearest-first list |

## Connect a Supabase project (idea, not tried at all)

1. Open a Supabase project’s SQL Editor and run `supabase/migrations/202612090001_naboskab.sql` once. The migration creates the tables and access rules for profiles, tool listings, loans and messages.
2. Enable email/password sign-up. Set the Auth Site URL to your frontend URL, or add it as an allowed redirect URL. For the local run, use `http://127.0.0.1:8000/`. 
3. Set `supabaseUrl` and `supabasePublishableKey` in `config.js`. Use the project URL and the browser-safe `sb_publishable_…` key. [Supabase API keys](https://supabase.com/docs/guides/database/secure-data)
4. Reload the frontend and create an account. If confirmation is enabled, verify your email. Then open **Profile** to list a tool with a pickup area. Sign in with a second account in another browser profile to borrow it and message the owner.

