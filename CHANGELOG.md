# Changelog

All notable changes to **SOS: System of Support** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- MIT `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md`.
- GitHub Issue templates (Bug Report, Feature Request, Add/Update Community Resource) and Pull Request template.
- GitHub Actions CI workflow (`lint-and-build`) for `main`.
- 192x192 and 512x512 PNG app icons for PWA installs, pre-cached with `sos.svg` so they load offline.

## [1.0.0] - 2026-12-16

### Added
- Offline-first Progressive Web App (PWA) with cache-first Service Worker (`public/sw.js`).
- Curated community resource directory across 7 Indian cities (Mumbai, Delhi, Pune, Bangalore, Chennai, Hyderabad, Kolkata) covering food, shelter, hospitals/PHCs, police/emergency, education, NGOs, and volunteer roles.
- Smart search with Service-Request Mode, Open Now filter, language filter, and transport estimates (walking, bus, car).
- Emergency Mode (`!`), CLI Mode (`Shift+C`), keyboard navigation, ASCII city map, usage stats, dark/light themes, and printable B&W emergency sheet.
- Privacy-first local persistence via `localStorage` for favorites, preferences, and user-submitted drafts.
