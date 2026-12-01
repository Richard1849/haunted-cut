# Haunted Cut design

The workspace contains two image slots and an ordered marker list. It has two instances, one for the demo and one for personal editing. View state stores the selected workspace, display mode, flashlight radius, and normalized pointer position.

The flashlight view layers two images in an aspect-ratio container. It uses a circular CSS clip on the second image. Pointer coordinates are calculated from the actual rendered bounds. The side-by-side view uses the same source images with proportional scaling.

Each import gets a slot revision to avoid letting an older decode overwrite a newer file. Personal image blobs and issue data are serialized to a single IndexedDB record. A serialized write queue keeps rapid edits ordered.

Starting a new personal pair has a confirmation dialog. Confirmation advances both slot revisions, clears the personal workspace and writes that empty state after preceding saves. The demo keeps its own images and markers.

The pointer records the farthest distance traveled since pressing down. This keeps a drag that returns close to its starting point from creating a marker.

The original demo pair is drawn with Canvas using the same scene in both frames. Two props and the desk lamp change in the second frame. The images are generated locally on first load.

The CSV exporter preserves filenames and multiline notes, includes coordinates as percentages, and prefixes formula-like strings with an apostrophe before escaping them for a spreadsheet.
