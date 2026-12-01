# Islamiyat Video Studio

A standalone, browser-based video creation workspace for the Islamiyat site.

## Current first-stage capabilities

- Arabic-first, responsive editor with a charcoal, grey and gold visual system.
- Landscape 16:9 and portrait 9:16 compositions.
- Editable Arabic title and supporting text.
- Optional local image background and optional local audio narration/recitation.
- Animated canvas preview and MP4 export through Mediabunny and the browser WebCodecs encoders.
- 720p and 1080p output presets, 30 FPS, and a maximum duration of 60 seconds.
- Service-worker precache and route-aware offline navigation.
- A bilingual navigation entry on the existing homepage.

## Privacy and dependencies

- Selected image and audio files are read locally by the browser. This module does not upload them to Supabase or another server.
- The export engine is loaded on demand from the pinned jsDelivr ESM URL for Mediabunny 1.66.5. The first export therefore requires an internet connection.
- Mediabunny is distributed under MPL-2.0. Review the license and pinned release before changing the dependency.
- Output currently uses an in-memory buffer. Keep the 60-second limit and monitor output size; the in-memory target is intended for small files, not long-form production.
- WebCodecs and compatible MP4 video/audio encoders are required. Availability varies by browser and device.

## Religious-content safeguards

This is a design and rendering tool, not an automated religious fact-checker or fatwa service. It must not claim that a verse, hadith, translation, tafsir, or narration has been verified unless a separate trusted-source verification process has actually run. Review all religious text and source attributions before publication. Do not depict Prophets or Messengers.

## Not yet included

- AI script generation or automated research.
- Automated recitation or voice generation.
- Multi-scene timeline editing, transitions between independent clips, subtitles as a separate selectable track, or server-side rendering.
- Automatic social publishing or scheduling.

These features require separate reviewed modules and explicit source, rights, security, and quality checks.
