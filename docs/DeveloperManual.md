# Developer Manual

This guide is for developers taking over Policy Pulse. It assumes you know basic web development (Node.js, Express, REST APIs) but haven't seen this project before.

## How the app is built

```
Federal Register API  →  Express backend (index.js)  →  Front end (public/)  →  User
                                   ↕
                          Supabase (saved_documents table)
```

- **Front end:** plain HTML, CSS, and JavaScript in the `public/` folder. It never calls outside services directly; every request goes through our backend with `fetch()`.
- **Back end:** an Express server in `index.js`, built from the INST377 Week 13 template.
- **Database:** Supabase stores the shared reading list.
- **Front-end libraries:** [Chart.js](https://www.chartjs.org/) for the agency bar chart and [SweetAlert2](https://sweetalert2.github.io/) for pop-up messages. Both load from a CDN in `explore.html`.

| File | What it does |
| --- | --- |
| `index.js` | Express server and all API endpoints |
| `public/index.html` + `home.js` | Home page and reading list |
| `public/explore.html` + `explore.js` | Search, filters, chart, document cards, Save button |
| `public/about.html` | About and help page |
| `public/style.css` | Styles for every page |
| `vercel.json` | Vercel deployment settings |

## How to install the application and dependencies

1. Install [Node.js](https://nodejs.org/) (version 18 or newer).
2. Clone the repository and install the dependencies:

   ```bash
   git clone <your-repo-url>
   cd policy-pulse
   npm install
   ```

3. Create a free project at [supabase.com](https://supabase.com/). In the **SQL Editor**, run:

   ```sql
   create table saved_documents (
     id bigint generated always as identity primary key,
     document_number text unique not null,
     title text not null,
     agency text,
     document_type text,
     publication_date date,
     federal_register_url text,
     date_saved timestamptz default now()
   );

   alter table saved_documents enable row level security;
   create policy "Anyone can read" on saved_documents for select using (true);
   create policy "Anyone can save" on saved_documents for insert with check (true);
   ```

4. Copy `.env.example` to a new file named `.env` and fill in your values from Supabase (**Project Settings → API**):

   ```
   SUPABASE_URL=your-project-url
   SUPABASE_KEY=your-anon-public-key
   ```

   `.env` is listed in `.gitignore`, so your keys stay off GitHub.

## How to run the application on a server

**Locally:**

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000). `nodemon` restarts the server whenever you save a file.

**On Vercel:**

1. Push the repository to GitHub.
2. In Vercel, click **Add New → Project** and import the repository.
3. Under **Environment Variables**, add `SUPABASE_URL` and `SUPABASE_KEY`.
4. Click **Deploy**. `vercel.json` already tells Vercel to run `index.js`.

## How to run tests

There are no automated tests yet. To test by hand:

- Use Insomnia or Postman to send requests to each endpoint below and check the responses.
- In the browser, search with different filters, save a document, and confirm it appears on the Home page.
- Save the same document twice and confirm the "Already saved" message appears.

## Server API

### `GET /api/documents`

Gets up to 20 of the newest documents from the [Federal Register API](https://www.federalregister.gov/developers/documentation/api/v1) and returns only the fields the app needs. No API key is required.

Optional query parameters:

| Parameter | Example | Meaning |
| --- | --- | --- |
| `search` | `climate` | Keyword search |
| `agency` | `environmental-protection-agency` | Federal Register agency slug |
| `type` | `RULE`, `PRORULE`, `NOTICE`, `PRESDOCU` | Document type |
| `since` | `2026-12-01` | Published on or after this date |

Example response:

```json
[
  {
    "document_number": "2026-12345",
    "title": "Air Quality Standards Update",
    "agency": "Environmental Protection Agency",
    "document_type": "Rule",
    "publication_date": "2026-12-18",
    "abstract": "This rule updates...",
    "federal_register_url": "https://www.federalregister.gov/documents/..."
  }
]
```

### `GET /api/saved`

Reads every row from the Supabase `saved_documents` table, newest first. Used by the Home page reading list.

### `POST /api/saved`

Writes one document to the `saved_documents` table. Send JSON with the same fields that `GET /api/documents` returns. `document_number` and `title` are required.

| Status | Meaning |
| --- | --- |
| `200` | Saved |
| `400` | Missing `document_number` or `title` |
| `409` | Document is already in the reading list |
| `500` | Database error |

## Known bugs

- The reading list is shared by everyone who uses the app, because there are no user accounts.
- There's no way to remove a document from the reading list yet.
- Search shows only the 20 newest matching documents; there's no "load more" button.
- The agency dropdown lists only seven agencies.
- If a document lists several agencies, only the first one is shown.

## Roadmap

1. Add a `DELETE /api/saved/:id` endpoint and a Remove button.
2. Add pagination or a "Load more" button.
3. Load the full agency list from the Federal Register's `/agencies` endpoint.
4. Add user accounts with Supabase Auth so each person has a private reading list.
5. Add automated tests for the API endpoints (for example, with Jest and Supertest).
