# Policy Pulse

## Description

Policy Pulse makes it easier to see what the federal government is publishing. It pulls recent documents from the Federal Register and shows them as simple cards you can search, filter, and save to a reading list.

## Target Browsers

Works on current versions of Chrome, Firefox, Safari, and Edge on desktop, and on mobile browsers (Safari on iOS, Chrome on Android).

## Developer Manual

See the [Developer Manual](docs/DeveloperManual.md), also included below.

---

# Developer Manual

## Install

1. Install Node.js (version 18 or newer).
2. Clone the repo and install packages:
   ```
   git clone https://github.com/IsaOrtiz12/policy-pulse.git
   cd policy-pulse
   npm install
   ```
3. In Supabase, create a `saved_documents` table (SQL is in `docs/DeveloperManual.md`).
4. Create a `.env` file:
   ```
   SUPABASE_URL=your-supabase-url
   SUPABASE_KEY=your-supabase-key
   ```

## Run

```
npm start
```
Then open http://localhost:3000.

To deploy, import the GitHub repo into Vercel and add `SUPABASE_URL` and `SUPABASE_KEY` as environment variables.

## Tests

There are no automated tests. Endpoints were tested by hand in Insomnia and in the browser.

## API

| Method | Endpoint | What it does |
| --- | --- | --- |
| GET | `/api/documents` | Gets recent documents from the Federal Register. Optional filters: `search`, `agency`, `type`, `since` |
| GET | `/api/saved` | Gets the reading list from Supabase |
| POST | `/api/saved` | Saves a document to the reading list in Supabase |

## Known Bugs

- The reading list is shared by everyone (no user accounts).
- Saved documents can't be removed yet.
- Only the 20 newest results show up.

## Future Plans

- Add a Remove button for saved documents.
- Add a "Load more" button.
- Add user accounts so each person has their own reading list.