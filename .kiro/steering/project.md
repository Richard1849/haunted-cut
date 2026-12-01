---
inclusion: always
---

# Haunted Cut workspace

This project is a browser-only storyboard continuity checker. Use the existing static HTML, CSS, and JavaScript in dist/. The application has English and Chinese interfaces and a local synthetic demo pair. Localize application labels, sample issues, and CSV headers. Keep personal filenames and reshoot notes as entered.

Keep user frames on the device. Use browser object URLs for display and IndexedDB for the last personal workspace. Keep demo and personal state independent. Store marker positions in normalized coordinates. Keep the app working from a local server and from index.html opened as a file. Use no runtime dependencies.

Run npm run check and exercise the preview after modifying interactions. The files in .kiro/specs/haunted-cut govern this feature.
