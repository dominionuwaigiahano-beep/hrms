# HRMS — House Rental Management System (v2, Supabase)

A rebuild of the House Rental Management System — Benin City case study — as a
React single-page application with real multi-image upload, a fullscreen photo
gallery/lightbox, agent authentication, and an enquiry system, backed by Supabase.

## Stack

- **Frontend:** React 19 + Vite + React Router + Tailwind CSS v4
- **Backend:** Supabase — Postgres database (properties & enquiries), Supabase Auth (agents), Supabase Storage (photos)

## 1. Create a Supabase project

1. Go to https://supabase.com/dashboard and create a new project (no billing/card required for the free tier).
2. Wait for provisioning to finish (~2 minutes).
3. In the left sidebar, go to **Project Settings → API**. Copy the **Project URL** and the **anon / public** key.

## 2. Configure the app

Open `src/supabase.js` and replace the placeholders with your values from step 1.3:

```js
const SUPABASE_URL = "https://xxxxx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOi...";
```

## 3. Set up the database, security rules, and storage bucket

1. In the Supabase dashboard, go to **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this project, copy all of it, paste it into the editor, and click **Run**.

This one script creates:
- the `properties` and `enquiries` tables
- Row Level Security policies (public can browse listings and submit enquiries; only the owning agent can create/edit/delete their own listings and read enquiries addressed to them)
- the `property-images` Storage bucket, public for viewing, upload/delete restricted to the owning agent

## 4. Install and run locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`).

## 5. Create your first agent account

There's no public sign-up form by design — agents are provisioned by you:

- Supabase Dashboard → **Authentication → Users → Add user** → enter email + password → make sure "Auto Confirm User" is checked (so they can log in immediately without an email confirmation step).

Then log in at `/login` on your running site with those credentials.

## 6. Deploy the frontend

Any static host works since this is a Vite build. Two easy options:

**Netlify / Vercel** (recommended, free, drag-and-drop or Git-connected):
```bash
npm run build
```
Then drag the `dist` folder into Netlify's dashboard, or connect your GitHub repo and set build command `npm run build`, publish directory `dist`.

**Firebase Hosting** (if you'd still like a `.web.app` URL, this only needs the free Spark plan — Hosting doesn't require the billing upgrade Firestore/Storage do):
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # public directory: dist, single-page app: yes
npm run build
firebase deploy --only hosting
```

## Project structure

```
src/
  supabase.js               Supabase client + bucket name constant
  context/AuthContext.jsx   Agent auth state (login/logout, current user)
  components/
    Navbar.jsx               Top nav, shows agent status
    PropertyCard.jsx         Listing card (cover image, hover-swap secondary image)
    Filmstrip.jsx             Home hero contact-sheet strip of listing photos
    Lightbox.jsx              Fullscreen gallery viewer (keyboard nav, zoom, thumbnail rail)
    ImageUploader.jsx         Drag-and-drop multi-image upload to Storage, reordering, delete
    ProtectedRoute.jsx        Route guard for agent-only pages
  pages/
    Home.jsx                  Browse/search/filter properties
    PropertyDetails.jsx       Gallery + details + enquiry form
    Login.jsx                  Agent sign-in
    Dashboard.jsx              Agent's own listings + received enquiries
    AddEditProperty.jsx        Create/edit a listing with photo upload
supabase/
  schema.sql                 Tables, RLS policies, storage bucket + policies
```

## Data model

**`properties`**
```
id, title, location, type, price, bedrooms, bathrooms, description,
images: jsonb  -- [{ url, path }]   path = Storage path, used to delete the file later
agent_id, agent_name, created_at
```

**`enquiries`**
```
id, property_id, property_title, agent_id,
name, phone, message, status, created_at
```
