# Haunted Cut · 闹鬼剪辑室

Haunted Cut helps AI short-film creators check continuity between two storyboard frames before regenerating a shot. Move a flashlight across frame A to reveal the same area of frame B. Pin changes in props, eyelines or lighting and export a CSV reshoot list.

## Run locally

Open `dist/index.html` in a browser with JavaScript enabled, or run `npm start` and visit the address printed in the terminal. The default address is `http://127.0.0.1:4173`. No package installation is needed. Use a local server for reliable persistence across reloads.

The app follows your browser language. Add `?lang=en` for English or `?lang=zh` for Chinese. Imports and notes stay as entered.

## Try it

1. Move the flashlight over the mug in the built-in demo. The mug is green in A and red in B. Sweep over the envelope and desk lamp, or select **Side by side** to see both frames.
2. Select **Use my frames** and choose or drop two local images. The viewer preserves their aspect ratios. In the viewer, you can move the flashlight with the arrow keys.
3. Select **Add pin** and click the mismatch, or press Enter with the viewer focused. Choose a category and describe what to change. Selecting an issue takes the flashlight back to its pin.
4. Select **Export CSV** to download the shot filenames, categories, reshoot notes and pin coordinates as percentages measured from the upper-left corner.
5. Reload from the same browser and address to reopen your last pair when browser storage is available. Select **New pair** to clear your workspace after confirmation. The built-in demo is available from **Open demo**.

The app reads your files in the browser and stores the last personal pair and its pins in IndexedDB. The original demo is drawn with Canvas and is available on first launch without downloads or an account.

## How Kiro was used

Haunted Cut was built for the Kiroween 2026 Costume Contest. The flashlight is both part of the haunted desk theme and the comparison tool.

The root `.kiro` directory contains the requirements, design, tasks and project steering. Kiro CLI 3.7.1 used the project spec and source to implement the **New pair** confirmation and the gesture that suppresses a pin after a drag, even when the pointer returns near its starting point. The resulting changes were integrated and checked with the browser's real mouse and local storage.

## Deploy

Serve the contents of `dist/` as a static website. For GitHub Pages, the repository includes a workflow that checks the JavaScript and publishes `dist/` when the Pages source is set to GitHub Actions.

## 中文使用说明

用浏览器打开 `dist/index.html`，或用 `npm start` 启动本机服务。默认地址为 `http://127.0.0.1:4173`，无需安装项目依赖。页面随浏览器语言切换，也可以用 `?lang=zh` 或 `?lang=en` 指定语言。

先移动光圈看演示中变色的马克杯、移位的信封和更亮的台灯，再用「并排」核对全景。「使用我的素材」支持选图和拖入。点「标记穿帮」后在画面上添加标记，填写类别和补拍说明，也可以用方向键和回车。清单可以导出为 CSV。图片与标记保存在本机浏览器，同一浏览器和地址可以恢复。「新建一组」经确认后清空当前工作区，仍可从「查看演示」返回原始演示。

Kiroween 2026 参赛类别为 Costume Contest。根目录 `.kiro` 保存需求、设计、任务和项目约定。Kiro CLI 3.7.1 参与了新建一组的确认和拖动防误标功能。
