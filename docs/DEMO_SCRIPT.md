# Paw Patrol · five-minute showcase

Use a desktop browser at 1440 × 900 or similar and share that window in Zoom. All data is fictional. Download permissions should be enabled. Keep the exported CSV available to open.

Before recording: sign in as Office Manager, open Demo settings, choose Reset demo data, confirm Restore sample data, then sign out. Gloves should start at 35 boxes. Close unrelated tabs and notifications.

| Time      | Action and narration                                                                                                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:30 | Choose Office Manager (Alex Morgan), then Sign in to demo. “Paw Patrol gives our clinic manager a clear view of supplies and reorder needs. These are fictional accounts and data.”                       |
| 0:30–1:00 | Show Overview: 28 supplies, low-stock and out-of-stock counts, prioritized needs, recent activity. Point to the Nitrile gloves quick action at the bottom.                                                |
| 1:00–1:45 | Click Update stock for Nitrile gloves. Choose Record consumption, enter **10**, note “Showcase consumption”, and Save stock change. Stock changes from **35 to 25 boxes**. The reorder threshold is 25.   |
| 1:45–2:20 | Open Reorder list. Gloves now appear automatically. Explain suggested order: target 100 minus 25 on hand = **75 boxes**. Click Export CSV and briefly show the downloaded file.                           |
| 2:20–3:00 | On the gloves row, click Receive. Enter **50**, note “Showcase delivery”, save. Stock reaches **75 boxes** and gloves leave the reorder list automatically. This prototype does not send purchase orders. |
| 3:00–3:40 | Open Activity log. Show both glove transactions, quantity before/after, Alex Morgan, and timestamps. Refresh if desired, then sign in again to demonstrate browser persistence.                           |
| 3:40–4:25 | Sign out using the icon beside Alex Morgan. Select Clinic Staff (Jordan Lee) and sign in. Show read-only notice, inventory without Update actions, and disabled export on Reorder list.                   |
| 4:25–4:50 | “Authentication and permissions are browser simulations, not production security. Data is saved only in this browser. Capstone II will add AWS identity, API and shared database services.”               |
| 4:50–5:00 | End on Overview.                                                                                                                                                                                          |

Recovery: Office Manager and IT Administrator can reset sample data under Demo settings. Clinic Staff cannot reset or change stock. If browser storage is blocked/full, the app reports the issue and does not claim an unsaved transaction succeeded. Use an ordinary browser profile with storage enabled. If hosting is unavailable, run `npm ci`, `npm run build`, `npm run preview` and use the local URL printed by Vite.
