# Market Trader Android App — Phase 1

## Delivery approach
Build an installable Progressive Web App (PWA) from the existing static website. This avoids a paid app-builder and keeps the current website as the single content source.

## Included in this branch
- Web app manifest with Market Trader name, standalone display and brand theme.
- Android-friendly install prompt when Chrome emits the install event.
- Service worker for cached page shell and offline fallback.
- Branded app icon and offline notice.
- Existing website pages remain the app's content and navigation.

## Limitations
- Market prices, TradingView embeds, external videos and social links need an internet connection and are not represented as live while offline.
- Push notifications, user accounts and native Play Store packaging are not included in this first phase.
- SVG app icon install support must be verified on current Android Chrome devices; add PNG 192/512 icons if device testing requires them.

## Release gates
1. Run repository link and responsive browser QA.
2. Test install prompt and home-screen launch on Android Chrome.
3. Test standalone navigation, back behavior, offline fallback and service-worker update.
4. Confirm privacy/disclosure content and no unnecessary permissions.
5. Keep changes in a review branch until the owner approves merge/deployment.
6. Do not submit to Google Play or incur fees without explicit approval.
