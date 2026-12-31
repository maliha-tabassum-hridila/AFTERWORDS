# AFTERWORDS ✈️

### Somewhere, someone will understand.

An anonymous letter-sharing experience where unsent thoughts become paper airplanes.

AFTERWORDS is a creative web application built around a simple idea: sometimes, there are things we wish we could say but never send.

Write your thoughts, fold them into a paper airplane, and release them into the sky. Somewhere in the world, another person might discover your letter, read your words, and leave an anonymous reply.

**No profiles. No followers. No pressure. Just genuine human expression.**

---

## ✨ The Experience

AFTERWORDS transforms anonymous letter-sharing into an immersive experience.

Instead of scrolling through ordinary social media posts, users explore a virtual sky, discover floating paper airplanes, and unfold the letters hidden inside them.

### 🕊️ Features

- **Animated Sky Landing Page** — A full-screen animated sky with floating clouds, atmospheric effects, and custom 2.5D paper airplanes.
- **Write a Letter** — A stationery-inspired writing experience designed for expressing personal thoughts.
- **Interactive Paper Folding** — A multi-stage animation that transforms a written letter into a paper airplane.
- **Release Into the Sky** — Watch your airplane take flight and disappear into the clouds.
- **Catch a Plane** — Explore the virtual sky and discover letters shared by other people.
- **Unfold & Read** — Open discovered airplanes to reveal their hidden letters through an animated unfolding experience.
- **Anonymous Replies** — Respond to letters with short messages of up to 200 characters.
- **My Letters** — A private space for managing Sent letters, Received Replies, and Saved letters.
- **Daily Discovery Limit** — Discover up to five unique letters per day.
- **Optional Soundscape** — Subtle ambient audio, muted by default.
- **Responsive Design** — Designed for mobile, tablet, and desktop screens.

---

## 🎨 Design Philosophy

AFTERWORDS is designed to feel less like a conventional web application and more like stepping into a peaceful world above the clouds.

The visual direction combines:

- Dreamy sky-blue environments.
- Warm cream-coloured stationery.
- Soft sunlight and atmospheric cloud layers.
- Custom folded-paper airplane illustrations.
- Elegant editorial typography.
- Smooth transitions and meaningful micro-interactions.

The goal is to make every letter feel personal, thoughtful, and worth discovering.

---

## Live Demo :
https://afterwords-green.vercel.app/

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend application |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS 4 | Styling |
| Framer Motion | Animations and transitions |
| Supabase | Backend and cloud database |
| Supabase Auth | Anonymous authentication |
| Lucide React | Icons |

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- Bun package manager
- A Supabase account (for live cloud functionality)

### 1. Clone the repository

```bash
git clone https://github.com/maliha-tabassum-hridila/AFTERWORDS.git

cd AFTERWORDS
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Replace the placeholder values with your Supabase project credentials.

**Security note:** Never expose your Supabase service-role or secret key in frontend environment variables.

### 4. Configure Supabase

1. Create a project at [Supabase](https://supabase.com/).
2. Open the SQL Editor in your Supabase dashboard.
3. Execute the SQL schema provided in `supabase/schema.sql`.
4. Enable Anonymous Sign-Ins in Authentication settings.
5. Configure the required environment variables.

### 5. Run locally

```bash
bun run dev
```

Open the local development URL provided by Vite.

### 6. Build for production

```bash
bun run build
```

Run the project's TypeScript checks using the available scripts in `package.json`.

---

## 🗄️ Data & Demo Mode

AFTERWORDS supports two operating modes.

### Local Demo Mode

When Supabase credentials are unavailable, the application can run using browser-based local storage and demonstration content.

Demo data is stored locally and is not shared with other users.

### Live Cloud Mode

With Supabase configured, the application can use cloud authentication and database storage to share letters and anonymous replies between users.

Anonymous browser identities may not be recoverable if browser data is cleared or the user changes devices without an account recovery mechanism.

---

## 🔐 Privacy & Safety

AFTERWORDS focuses on anonymous interactions rather than public social profiles.

Key principles include:

- No public user profiles or follower system.
- Anonymous letter discovery and replies.
- Private access to personal letters and received replies.
- Reporting functionality for inappropriate content.
- No public display of private ownership information.

Users should avoid including personal information such as phone numbers, addresses, passwords, or other identifying details in their letters.

Production deployments should use properly configured Supabase Row Level Security (RLS) policies and server-side enforcement of discovery limits.

---

## 📁 Project Structure

```text
AFTERWORDS/
├── src/
│   └── Application source code
├── supabase/
│   └── schema.sql
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🌱 Project Vision

AFTERWORDS explores a quieter kind of connection: sharing something meaningful without needing to know who will read it.

A letter might travel nowhere physically, but its words can still reach someone who needs them.

**Not every letter needs an address.**

---

## 👩‍💻 Author

**Maliha Tabassum Hridila**

---

*Built with creativity, code, and a little bit of imagination. ✈️*
