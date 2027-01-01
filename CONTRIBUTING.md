# Contributing to SOS: System of Support

Thank you for helping make **SOS: System of Support** better! Because this project serves people looking for urgent food, shelter, medical, legal, and community help, accuracy, accessibility, and offline-first reliability matter most.

Please also read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

For questions, contributor coordination, and community discussion, join our [Discord server](https://discord.gg/GGg2QY5YGU).

---

## 🛠️ Local Development Setup

**Prerequisites:**
- Node.js **20+** (`.nvmrc` is included — run `nvm use`)
- `npm`

```bash
git clone https://github.com/nishtha-agarwal-211/SOS_System-of-Support.git
cd SOS_System-of-Support
nvm use
npm install
npm run dev
```

Before opening a pull request, make sure tests pass, linting is clean, and the production build succeeds:

```bash
npm run lint
npm run build
npm test
```

---

## 📍 Adding or Updating Community Resources

All resource entries live in `src/data/resources.ts`.

The `npm test` command runs `tests/resources.test.mjs` to validate that the resource list is non-empty, resource IDs are unique, required fields are present, cities and resource types are valid, `last_updated` dates use the `YYYY-MM-DD` format and represent valid dates, and optional coordinates stay within the 0–10 map bounds. Run this test whenever you add or update resource entries.

### Supported Cities
`Mumbai` | `Delhi` | `Pune` | `Bangalore` | `Chennai` | `Hyderabad` | `Kolkata`

### Resource Categories (`type`)
- `food` — Food centres & community kitchens
- `shelter` — Emergency shelters & night refuges
- `hospital` — Hospitals, clinics & urgent care
- `phc` — Primary Health Centres
- `police` — Police, helplines & emergency response
- `education` — Education & skill-building resources
- `ngo` — NGOs & community support
- `volunteer` — Volunteer opportunities

### Data Quality Guidelines
1. **Verify details** — Confirm phone numbers, addresses, operating hours, and eligibility before submitting.
2. **Use ISO dates** — Set `last_updated` to `YYYY-MM-DD` for when the entry was last verified.
3. **No private personal data** — Only include public/official helplines, institutional addresses, or publicly listed coordinator contacts.
4. **Keep it concise** — Use `micro_guide` for short, practical arrival tips (e.g., token timings or documents to carry).
5. **Mark urgent help** — Set `is_emergency: true` only for 24/7 or critical emergency services.

If you don't want to edit code directly, you can submit a resource using the **"Add or Update Community Resource"** GitHub issue template.

---

## 🔀 Pull Request Guidelines

1. **Get assigned to an issue first** — Do not open a Pull Request without being assigned to an issue. Comment `/assign` on an open unassigned issue (or `/unassign` / `/abort` to step down) and wait for assignment before submitting a PR. Contributors may be assigned a maximum of **2 open issues** at a time.
2. Fork the repository and create a branch from `main` (e.g., `feat/add-pune-shelters` or `fix/keyboard-nav`).
3. Keep changes focused and well-scoped.
4. Preserve the project's core principles:
   - **Offline-first:** Do not introduce runtime dependencies on external APIs for core resource lookup.
   - **Privacy-first:** Do not add analytics, trackers, or third-party data collection.
   - **Keyboard & low-bandwidth friendly:** Ensure UI changes remain keyboard-navigable and lightweight.
5. Run `npm run lint`, `npm run build`, and `npm test` locally.
6. Open a Pull Request using the PR template and describe what you changed and why.

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
