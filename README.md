# Campus Marketplace

IS117 Group Business research for a proposed NJIT student marketplace.

**Published documentation:** https://vvm3-it.github.io/campus-marketplace/  
**Shared repository:** https://github.com/vvm3-IT/campus-marketplace

**Team:** Varnit Monga (@vvm3-IT), Chase Carty (@chaseac-cpu), Jovan Fernandez (@Jovandon9).

## Assignment record
- [Research and original sources](docs/research.md)
- [Two persona hypotheses](docs/personas.md)
- [Positioning, feature decisions, and planned checks](docs/decisions.md)
- [Brand Studio reuse and honest persuasion](docs/design.md)
- [Member contributions](docs/team.md)
- [Varnit's completed AI-assisted research contribution](docs/varnit.md)
- [Verification and AI assistance](docs/verification.md)

Change note: researched three marketplace precedents, compared two positions, drafted two labeled persona hypotheses, documented design decisions and checks, reused Brand Studio, and published the shared VitePress record.

Open work: Chase's AI-assisted contribution draft awaits his confirmation; Jovan's identifiable contribution and course-required peer review remain outstanding. [Chase #1](https://github.com/vvm3-IT/campus-marketplace/issues/1) · [Jovan #2](https://github.com/vvm3-IT/campus-marketplace/issues/2). [Varnit's research task #3](https://github.com/vvm3-IT/campus-marketplace/issues/3) is complete. Task issues are not peer-review evidence. No interviews or product usability results are claimed. Canvas submission has not been performed.

## Site files

The three frontend demos are built from the `plan/campus-marketplace` branch. Each uses the same seed listings and has independent browser storage.

| Demo | Layout |
| --- | --- |
| [Student publication](https://chaseac-cpu.github.io/campus-marketplace/marketplace/publication/) | Newsprint palette, Newsreader masthead, and a campus photo essay opening |
| [Campus classifieds](https://chaseac-cpu.github.io/campus-marketplace/marketplace/classifieds/) | Slate and navy, IBM Plex Sans, and a search-first comparison table |
| [Campus storefront](https://chaseac-cpu.github.io/campus-marketplace/marketplace/storefront/) | Peach and burgundy, DM Sans, and a photo-led catalog |

The publication references the [NJIT Vector](https://njitvector.com/) for its campus-first story hierarchy. The classifieds reference [Craigslist North Jersey](https://newjersey.craigslist.org/search/sss) for concise result rows and [USWDS tables](https://designsystem.digital.gov/components/table/) for stacking columns on phones. The storefront references [IKEA Home Office](https://www.ikea.com/us/en/rooms/home-office/) for pairing products with the spaces they serve. Each edition has its own stylesheet and local typeface. The demo interactions and accessibility defaults are shared.

Choose **Verified test buyer** to reveal a fictional seller email, send a simulated message, or start a pickup or shipping order. Choose **Verified test seller** to reply, create or edit a listing, or mark a paid or skipped shipping order shipped. For pickup, mark the item inspected before choosing simulated payment or continuing without checkout. The Messages & orders page starts with a calculator conversation and a laptop-stand shipping order.

Eberhardt Hall and reference item photographs are credited in the demos. The demo uses browser storage, and each browser starts with its own sample activity.

Open the Settings gear to choose default filters and sorting, adjust text size, choose the edition’s display option, manage unread badges, or download that edition’s data. Preferences are stored separately for each edition in the current browser.

Run `npm run marketplace:dev` to open local previews on port 4174. The command prints all three URLs. Open any of them and save a file under `marketplace/` to reload the preview automatically. Set `MARKETPLACE_PORT` if that port is in use. The public GitHub Pages deployment serves the static demos independently of this local server.

The remaining configuration, theme, assets, and GitHub Actions workflow publish this research record with VitePress. Run `npm install` and `npm run docs:dev` locally; `npm run docs:build` generates the published site.
