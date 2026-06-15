# CARDD — Contact–Deal Association Card

A custom HubSpot CRM UI Extension that displays a card on the **Contact record** page. It associates a specific Deal with the currently viewed Contact via a local Express server exposed through ngrok.

## Overview

- **Type:** HubSpot UI Extension (CRM Card)
- **Location:** Contact record middle panel
- **Frontend:** React + TypeScript (`newcard.tsx`)
- **Backend:** Express server (`server.js`) using ngrok as a public endpoint
- **Platform version:** 2026.03

## How It Works

1. The card renders on a Contact record and shows the current `contactId` and a hardcoded `dealId`.
2. Clicking **"Associate Deal"** triggers `hubspot.fetch()` to call `POST /associate-deal` on the local server via its ngrok URL.
3. The Express server receives the `contactId`, then calls the HubSpot CRM v4 Associations API:
   ```
   PUT /crm/v4/objects/contacts/{contactId}/associations/deals/{dealId}
   ```
   using `associationCategory: HUBSPOT_DEFINED` and `associationTypeId: 4` (Contact → Deal).
4. On success, the card shows a success alert; on failure, it shows the returned error message.

## Project Structure

```
cardd/
├── src/
│   └── app/
│       └── cards/
│           ├── newcard.tsx          # CRM card React component
│           ├── card-hsmeta.json     # Card configuration/metadata
│           └── package.json
├── server.js                        # Express server (association logic)
├── .env                              # HUBSPOT_TOKEN (not committed)
├── hsproject.json                   # HubSpot project configuration
├── app-hsmeta.json                  # App configuration/metadata
└── package.json
```

## Prerequisites

- Node.js and npm
- [HubSpot CLI](https://developers.hubspot.com/docs/platform/install-hubspot-cli) (`npm install -g @hubspot/cli`)
- A HubSpot developer account / test portal
- [ngrok](https://ngrok.com/) for exposing the local server
- A Private App access token with scopes:
  - `crm.objects.contacts.read`
  - `crm.objects.deals.read`
  - `crm.objects.deals.write`
  - `crm.associations.read`
  - `crm.associations.write`

## Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd cardd
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:
   ```
   HUBSPOT_TOKEN=your_private_app_token_here
   PORT=3000
   ```
   > `.env` is gitignored and must be created locally.

4. Authenticate the HubSpot CLI:
   ```bash
   hs auth
   ```

## Running Locally

1. Start the Express server:
   ```bash
   node server.js
   ```

2. Expose it with ngrok:
   ```bash
   ngrok http 3000
   ```

3. Copy the generated `https://*.ngrok-free.dev` URL and update `NGROK_URL` in `src/app/cards/newcard.tsx`.

4. Upload and watch the UI extension:
   ```bash
   hs project upload
   hs project watch
   ```

## Configuration Notes

- **`DEAL_ID`** is currently hardcoded in both `newcard.tsx` and `server.js` (`329290029801`). Update this to associate a different deal, or extend the app to make it dynamic.
- **`NGROK_URL`** changes every time ngrok restarts (on the free tier) and must be updated in `newcard.tsx` accordingly.
- Association type `4` corresponds to the default HubSpot Contact → Deal association.

## Configuration Files

| File | Purpose |
|------|---------|
| `hsproject.json` | Defines project name, source directory, and platform version |
| `card-hsmeta.json` | Defines the CRM card's title, location, and data fetch settings |
| `app-hsmeta.json` | App-level configuration |
| `.env` | Stores `HUBSPOT_TOKEN` (excluded from version control) |

## TODO / Improvements

- Replace hardcoded `DEAL_ID` with a deal picker or search
- Replace ngrok with a deployed serverless function for production use
- Add input validation and richer error handling on the server
