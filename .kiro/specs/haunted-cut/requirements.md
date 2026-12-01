# Haunted Cut requirements

## 1. Load two frames

- WHEN a creator selects or drops a decodable image into either slot, THE SYSTEM SHALL replace that slot and display the image without changing the other slot.
- WHEN an image cannot be decoded, THE SYSTEM SHALL keep the existing frame and show a short actionable message.
- WHEN a creator uploads a personal frame from the demo, THE SYSTEM SHALL show the personal workspace. THE SYSTEM SHALL keep the demo data separately.

## 2. Inspect continuity

- WHEN both frames are loaded, THE SYSTEM SHALL show the first frame outside the flashlight and reveal the second frame inside it.
- WHEN the creator moves the pointer or presses an arrow key in the viewer, THE SYSTEM SHALL move the flashlight to the corresponding position.
- WHEN the creator chooses the side-by-side view, THE SYSTEM SHALL show both full frames.

## 3. Capture and export fixes

- WHEN the creator adds a marker, THE SYSTEM SHALL attach the marker to a normalized point within the displayed frame pair.
- WHEN the creator selects a marker, THE SYSTEM SHALL allow editing its category and note and provide its position in the viewer.
- WHEN the creator exports the checklist, THE SYSTEM SHALL download a CSV of all current markers with frame names, locations, categories, and notes.

## 4. Keep work local

- WHERE browser storage is available, THE SYSTEM SHALL recover the last personal frame pair and its markers when reopened from the same origin.
- THE SYSTEM SHALL process personal files in the browser.
- WHEN a creator starts a new personal pair and confirms, THE SYSTEM SHALL clear the previous personal workspace while keeping the demo available. IF the creator cancels, THE SYSTEM SHALL keep the previous pair and its markers.
- IF an import from the previous pair finishes after a reset, THE SYSTEM SHALL ignore the obsolete import.

## 5. Distinguish touch and pointer gestures

- WHEN dragging the flashlight, THE SYSTEM SHALL move the inspection area and keep the marker list unchanged.
- WHEN the creator taps or clicks in marker mode, THE SYSTEM SHALL place a marker at that position.

## 6. Open in English or Chinese

- WHEN the browser language is Chinese, THE SYSTEM SHALL select Chinese by default. Otherwise the default is English.
- WHEN a supported language is requested via the lang query parameter, THE SYSTEM SHALL show interface text and demo content in that language.
- WHEN exporting a list, THE SYSTEM SHALL use the active language for column headers and category names and keep personal names and notes as entered.
