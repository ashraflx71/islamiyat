# مملكة الصور الإسلامية

Standalone image workspace for the Islamiyat static PWA.

## Current foundation
- Responsive Arabic-first visual library.
- User-selected JPG, PNG and WebP images (12 MB per image).
- Local-only IndexedDB storage; files are not uploaded by this page.
- Search, category filtering, favorites, download and delete.
- Design brief builder that copies a prompt; it does not claim to generate images.
- No third-party image assets are bundled, so the starter library does not imply unknown ownership or licensing.

## Safety and content integrity
- Users must add only images they own or are licensed to use.
- Generated images must not invent Quranic verses, Hadith, religious attributions or sacred text.
- Add verified religious text manually after checking the original source.
- Do not depict Prophets or Messengers.
- Any future generation endpoint must be server-side, authenticated, rate-limited, cost-controlled and use secret bindings; never expose provider API keys in browser JavaScript.
- Any public/shared gallery requires moderation, provenance, license metadata and deletion/reporting controls.

## Not yet implemented
- Server-backed curated asset catalog and licensing review.
- Actual AI image generation; the page currently prepares a design prompt only.
- Supabase sync, account-based sharing, moderation workflows and automatic social publishing.
- Automated image safety screening. Do not present this starter as a fully deployed production service.

## Verification
Run JavaScript syntax checks for image-kingdom.js and video-studio.js, inspect links and service-worker precache, and test IndexedDB add/search/favorite/download/delete in a real browser before merging or deployment.
