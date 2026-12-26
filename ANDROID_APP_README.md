# Market Trader Android-ready PWA foundation

This branch adds the installable Progressive Web App foundation to the existing GitHub Pages site.

## Included
- Web app manifest with standalone display, theme and app icon.
- Same-origin service worker with a limited app-shell cache and offline navigation fallback.
- Home page manifest metadata and service-worker registration.

## Android installation test
1. Deploy this branch to an HTTPS preview/staging URL (or merge only after review and approval).
2. Open the site in Chrome on Android.
3. Choose Install app / Add to Home screen.
4. Verify standalone launch, navigation, online chart embeds and offline fallback.

## Limitations
- This is a PWA, not a signed Android APK/AAB.
- TradingView embeds and third-party content require internet access.
- Push notifications, user accounts, background alerts and Play Store packaging are not included.
- Offline support is limited to cached app-shell resources; no live market data is stored offline.
