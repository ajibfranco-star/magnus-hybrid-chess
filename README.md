# Stockfish Chess Android

A GitHub-ready Capacitor Android project for a chess app with a Stockfish engine and a Hybrid-style near-best move selector.

## Build APK through GitHub
1. Create a new repository on GitHub.
2. Upload all files and folders from this project to the repository root.
3. Open **Actions** and run **Build Android APK** (or push to `main`).
4. When the workflow finishes, open its run and download the artifact named `Stockfish-Chess-debug-apk`.
5. Extract the ZIP; install `app-debug.apk` on Android. Allow installation from the browser/file manager if Android asks.

## Notes
- This starter uses Stockfish 16 from a CDN; internet access is required for the engine.
- Hybrid mode examines up to four Stockfish principal variations and sometimes chooses a near-equal alternative (within 0.22 pawns) to reduce repetitive play without intentionally blundering.
- At maximum strength, the engine is not Elo-limited; it uses a longer move budget. Performance depends on the phone.
- This is a human-like variation layer, not an imitation of Magnus Carlsen's personal decisions or thought process.
- This is a debug APK for testing, not a Play Store signed release.
- Review Stockfish licensing and package distribution requirements before publishing or redistributing a release.
