# Dairy Ledger (PWA)

Mobile-first ledger for daily dairy deliveries to hostels. React + Vite + Tailwind + Firebase (Firestore, real-time). Two phones stay in sync live. Works offline and syncs when the phone is back online.

## 1. Run it on your computer

Needs Node 18 or newer.

```bash
cd dairy-ledger
npm install
cp .env.example .env     # then fill it in (step 3)
npm run dev
```

## 2. Create the Firebase project (free Spark plan)

1. Go to https://console.firebase.google.com and click **Add project**. Turn Google Analytics off.
2. **Build > Firestore Database > Create database**. Pick a region near you (for example `asia-south1` Mumbai) and choose **Production mode**.
3. **Build > Authentication > Get started > Sign-in method > Email/Password > Enable** (leave "Email link" off).
4. **Authentication > Users > Add user**:
   - Email: `ledger@dairy.app` (any address works, but it must match `VITE_LEDGER_EMAIL` and the rules file)
   - Password: `dairy` followed by your PIN. For PIN `4821` the password is `dairy4821`.

   This one shared account is the PIN gate. You and your brother both type only the PIN in the app.
5. **Firestore Database > Rules**: paste the contents of `firestore.rules` and click **Publish**. This is what actually blocks strangers. Without it, the PIN screen would be cosmetic.
6. **Project settings (gear icon) > General > Your apps > Web (`</>`)**: register an app named `dairy-ledger`. Firebase shows a `firebaseConfig` object. You need it for step 3.

## 3. Paste your Firebase keys

Open the `.env` file you copied from `.env.example` and copy each value from `firebaseConfig`:

| `.env` variable | `firebaseConfig` field |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

Also set `VITE_BUSINESS_NAME` (shown in the WhatsApp message) and leave `VITE_LEDGER_EMAIL` as the email from step 2.4.

Do not wrap values in quotes. Restart `npm run dev` after editing `.env`. The file is git-ignored.

The Firebase web keys are not secrets. They only identify your project. The Firestore rules plus the PIN protect your data.

## 4. Deploy to a live URL

Push this folder to a GitHub repository first. In every option below, add the same six `VITE_FIREBASE_*` variables plus `VITE_LEDGER_EMAIL` and `VITE_BUSINESS_NAME` as **environment variables** in the host's dashboard. The `.env` file is not uploaded. Vite bakes these values in at build time, so redeploy after changing any of them.

Settings for all hosts: build command `npm run build`, output directory `dist`.

### Vercel
1. https://vercel.com > **Add New > Project** > import the repository.
2. Framework preset: **Vite** (auto-detected).
3. Open **Environment Variables** and add the variables above.
4. **Deploy**. You get `https://<name>.vercel.app`.

### Netlify
1. https://app.netlify.com > **Add new site > Import an existing project** > pick the repository.
2. Build command `npm run build`, publish directory `dist`.
3. **Site configuration > Environment variables** > add the variables, then **Deploy**.

### AWS Amplify
1. Amplify console > **Create new app > Host web app** > connect the repository.
2. Build settings are detected. Confirm the output directory is `dist`.
3. **Advanced settings > Environment variables**: add the variables, then deploy.

## 5. Install on the phones

Open the live URL in Chrome (Android) and choose **Add to Home screen / Install app**. On iPhone use Safari > Share > **Add to Home Screen**. Both of you enter the same PIN once. The phone stays signed in until you tap **Lock app** in Settings.

In **Settings**, pick whether each phone is "Me" or "Brother". New entries then pre-select the right name.

## How it works

- `customers` collection: hostel name, WhatsApp number, per-product rates, archived flag.
- `entries` collection: one document per delivery or payment. Each delivery stores the rates used at the time, so changing a rate later does not change old bills.
- Due balance = all deliveries minus all payments for a hostel, across every month.
- The monthly ledger shows balance brought forward, billed, paid, and due at month end.
- "No delivery on this date" logs a zero entry so the home-screen alert stops for that hostel.
- Hostels can be archived, not deleted, so history and balances stay intact.

## Limits to know about

- A 4-digit PIN has only 10,000 combinations. Firebase rate-limits repeated wrong sign-ins, but a 6 to 8 digit PIN is safer. Set one in step 2.4 and in Settings > Change PIN.
- If you change `VITE_LEDGER_EMAIL`, change the email in `firestore.rules` too.
- Download a CSV backup from Settings now and then. The free tier has no automatic backups.
- Free-tier quotas (50k reads and 20k writes per day) are far above what two people logging a few entries a day will use.
