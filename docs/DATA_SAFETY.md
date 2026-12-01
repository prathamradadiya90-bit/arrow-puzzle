# Google Play Data Safety Declaration — Arrow Escape: Daily Brain Puzzle

| Category | Collected | Shared | Purpose | Ephemeral / User-Controlled |
| :--- | :---: | :---: | :--- | :--- |
| **App Activity** (Gameplay events, level completions) | Optional (Analytics) | No | App functionality, Analytics | Local-first; anonymized if Firebase Analytics enabled |
| **App Info & Performance** (Crash logs, diagnostics) | Optional (Crashlytics) | No | Diagnostics & stability | Automated crash reporting |
| **Device or Other IDs** (Advertising ID) | Only with Consent | Yes (AdMob SDK) | Advertising | Controlled via GDPR/UMP Consent in Settings; disabled if Remove Ads purchased |
| **Purchase History** | Yes (via Google Play) | No | App functionality (Entitlements) | Handled by Google Play Billing |
| **Personal Info** (Name, Email, Phone, Location) | **No** | **No** | N/A | No account or login required |

## Security Practices
- Data in transit is encrypted via HTTPS/TLS where native SDKs communicate with Google Play / AdMob.
- Local backup exports use integrity checksums.
- Users can reset or delete local data at any time by clearing app storage.
