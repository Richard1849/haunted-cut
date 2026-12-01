(() => {
  "use strict";

  const { english, translate: t } = window.hauntedCutLocale;
  const kinds = {
    prop: t("道具", "Prop"),
    eyeline: t("视线", "Eyeline"),
    light: t("光线", "Lighting"),
    other: t("其他", "Other")
  };
  const byId = id => document.getElementById(id);
  const clamp = value => Math.min(1, Math.max(0, value));
  const number = index => String(index + 1).padStart(2, "0");
  const controls = {
    imageArea: byId("image-area"),
    imageA: byId("image-a"),
    imageB: byId("image-b"),
    splitA: byId("split-a"),
    splitB: byId("split-b"),
    markers: byId("markers"),
    modeLens: byId("mode-lens"),
    modeSide: byId("mode-side"),
    mark: byId("toggle-mark"),
    issues: byId("issue-list"),
    editor: byId("issue-editor"),
    note: byId("issue-note"),
    category: byId("issue-category"),
    feedback: byId("feedback"),
    newGroup: byId("new-group"),
    newGroupDialog: byId("new-group-dialog"),
    export: byId("export")
  };

  const demo = window.createHauntedCutDemo();
  const personal = { frames: [null, null], issues: [], selected: null };
  const view = {
    source: "demo",
    mode: "lens",
    marking: false,
    position: { x: 0.58, y: 0.74 },
    radius: 88
  };
  const workspace = () => view.source === "demo" ? demo : personal;
  const selectedIssue = () => workspace().issues.find(issue => issue.id === workspace().selected);
  const database = openDatabase();
  const pendingFrames = [0, 0];
  let writeQueue = Promise.resolve();
  let switchCount = 0;
  let feedbackTimer;
  let pointerStart;

  function openDatabase() {
    return new Promise(resolve => {
      if (!("indexedDB" in window)) {
        resolve(null);
        return;
      }
      const request = window.indexedDB.open("haunted-cut-local", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("workspaces");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    }).catch(() => null);
  }

  async function readPersonal() {
    const db = await database;
    if (!db) return null;
    return new Promise((resolve, reject) => {
      const request = db.transaction("workspaces").objectStore("workspaces").get("personal");
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  function rememberPersonal() {
    const snapshot = {
      frames: personal.frames.map(frame => frame ? {
        blob: frame.blob,
        name: frame.name,
        width: frame.width,
        height: frame.height
      } : null),
      issues: personal.issues.map(issue => ({ ...issue })),
      selected: personal.selected
    };

    writeQueue = writeQueue.then(async () => {
      const db = await database;
      if (!db) return;
      await new Promise((resolve, reject) => {
        const transaction = db.transaction("workspaces", "readwrite");
        transaction.objectStore("workspaces").put(snapshot, "personal");
        transaction.oncomplete = resolve;
        transaction.onabort = () => reject(transaction.error);
      });
    }).catch(() => showMessage(t("本机存储暂不可用，可以先导出补拍清单。", "Local storage is unavailable. Export the reshoot list to keep it.")));
  }

  async function restorePersonal() {
    const saved = await readPersonal().catch(() => null);
    if (!saved || !Array.isArray(saved.frames)) return;
    personal.frames = [0, 1].map(index => {
      const frame = saved.frames[index];
      if (!frame?.blob || !frame.width || !frame.height) return null;
      return { ...frame, src: URL.createObjectURL(frame.blob) };
    });
    personal.issues = Array.isArray(saved.issues) ? saved.issues : [];
    personal.selected = saved.selected ?? personal.issues[0]?.id ?? null;
    if (switchCount === 0 || view.source === "personal") {
      changeWorkspace("personal");
    }
  }

  function showMessage(message) {
    clearTimeout(feedbackTimer);
    controls.feedback.textContent = message;
    controls.feedback.hidden = false;
    feedbackTimer = setTimeout(() => { controls.feedback.hidden = true; }, 3000);
  }

  function setFrameImage(image, frame, show = true) {
    if (frame && image.getAttribute("src") !== frame.src) image.src = frame.src;
    if (!frame) image.removeAttribute("src");
    image.hidden = !show || !frame;
  }

  function updateLens() {
    const { x, y } = view.position;
    controls.imageArea.style.setProperty("--lens-x", x * 100 + "%");
    controls.imageArea.style.setProperty("--lens-y", y * 100 + "%");
    controls.imageArea.style.setProperty("--lens-radius", view.radius + "px");
    byId("lens-value").value = String(view.radius);
  }

  function renderFrames() {
    const [a, b] = workspace().frames;
    const front = a ?? b;
    const paired = Boolean(a && b);
    const aspect = front ? front.width / front.height : 16 / 9;
    controls.imageArea.style.setProperty("--aspect", String(aspect));
    controls.imageArea.classList.toggle("is-marking", view.marking && paired);
    controls.modeLens.setAttribute("aria-pressed", String(view.mode === "lens"));
    controls.modeSide.setAttribute("aria-pressed", String(view.mode === "side"));
    controls.mark.setAttribute("aria-pressed", String(view.marking && paired));
    controls.mark.disabled = !paired;
    byId("lens-control").hidden = view.mode !== "lens" || !paired;
    byId("stage").hidden = view.mode === "side";
    byId("split-view").hidden = view.mode !== "side";
    byId("workspace-switch").textContent = view.source === "demo" ? t("使用我的素材", "Use my frames") : t("查看演示", "Open demo");
    controls.newGroup.hidden = view.source === "demo";
    controls.newGroup.disabled = !front && workspace().issues.length === 0;
    byId("viewer-mode-status").textContent = view.source === "demo" ? t("演示素材", "Demo frames") : t("我的素材", "My frames");

    setFrameImage(controls.imageA, front);
    setFrameImage(controls.imageB, b, paired);
    setFrameImage(controls.splitA, a);
    setFrameImage(controls.splitB, b);
    byId("split-empty-a").hidden = Boolean(a);
    byId("split-empty-b").hidden = Boolean(b);
    byId("stage-empty").hidden = Boolean(front);
    byId("stage-tag").hidden = !front;
    byId("stage-tag").textContent = a ? t("画面 A", "Frame A") : t("画面 B", "Frame B");
    byId("lens-tag").hidden = !paired;
    byId("lens-ring").hidden = !paired;

    [a, b].forEach((frame, index) => {
      const label = index === 0 ? "a" : "b";
      const frameName = byId("name-" + label);
      frameName.textContent = frame?.name || t("点选或拖入", "Choose or drop an image");
      frameName.title = frame?.name || "";
      byId("split-name-" + label).textContent = frame?.name || "";
    });

    let hint = t("可将文件拖到对应的镜头栏。", "Drop each image on its shot slot.");
    if (front && !paired) {
      hint = a ? t("加入后一镜即可开始比对。", "Add the next shot to compare.") :
        t("加入前一镜即可开始比对。", "Add the previous shot to compare.");
    }
    if (paired) {
      const differentRatio = Math.abs(a.width / a.height - b.width / b.height) > 0.025;
      hint = differentRatio ? t("画幅不同，按原比例居中显示。", "Different aspect ratios. Both frames are centered at their original proportions.") :
        "A " + a.width + " × " + a.height + " · B " + b.width + " × " + b.height;
      if (view.marking) {
        hint = t("点画面添加标记。用方向键移动光圈，回车也能标记。", "Click to pin, or move the beam with the arrow keys and press Enter.");
      }
    }
    byId("frame-info").textContent = hint;
    updateLens();
  }

  function focusIssueIn(list, id) {
    Array.from(list.querySelectorAll("button"))
      .find(button => button.dataset.issue === id)?.focus({ preventScroll: true });
  }

  function chooseIssue(id, focusArea) {
    workspace().selected = id;
    const issue = selectedIssue();
    if (issue) view.position = { x: issue.x, y: issue.y };
    render();
    if (focusArea) focusIssueIn(focusArea, id);
    if (view.source === "personal") rememberPersonal();
  }

  function renderMarkers() {
    controls.markers.replaceChildren();
    workspace().issues.forEach((issue, index) => {
      const marker = document.createElement("button");
      marker.type = "button";
      marker.className = "marker";
      marker.dataset.issue = issue.id;
      marker.style.left = issue.x * 100 + "%";
      marker.style.top = issue.y * 100 + "%";
      marker.style.setProperty("--pin-color", "var(--" + issue.kind + ")");
      marker.textContent = number(index);
      marker.title = kinds[issue.kind] + " · " + (issue.note || t("待补说明", "No reshoot note yet"));
      marker.setAttribute("aria-label", t("标记 ", "Pin ") + number(index) + t("，", ", ") + kinds[issue.kind]);
      marker.setAttribute("aria-pressed", String(workspace().selected === issue.id));
      marker.addEventListener("click", event => {
        event.stopPropagation();
        chooseIssue(issue.id, controls.markers);
      });
      controls.markers.append(marker);
    });
  }

  function renderIssues() {
    const { issues, selected } = workspace();
    byId("issue-count").textContent = issues.length + t(" 处穿帮", issues.length === 1 ? " issue" : " issues");
    byId("issues-empty").hidden = issues.length > 0;
    controls.export.disabled = issues.length === 0;
    controls.issues.replaceChildren();
    issues.forEach((issue, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "issue-row";
      button.dataset.issue = issue.id;
      button.style.setProperty("--pin-color", "var(--" + issue.kind + ")");
      button.setAttribute("aria-pressed", String(issue.id === selected));
      const label = document.createElement("span");
      label.className = "issue-number";
      label.textContent = number(index);
      const contents = document.createElement("span");
      contents.className = "issue-contents";
      const kind = document.createElement("span");
      kind.className = "issue-kind";
      kind.textContent = kinds[issue.kind];
      const preview = document.createElement("span");
      preview.className = "issue-preview";
      preview.textContent = issue.note || t("添加补拍说明", "Add a reshoot note");
      contents.append(kind, preview);
      button.append(label, contents);
      button.addEventListener("click", () => chooseIssue(issue.id, controls.issues));
      item.append(button);
      controls.issues.append(item);
    });
  }

  function renderEditor() {
    const issue = selectedIssue();
    controls.editor.hidden = !issue;
    if (!issue) return;
    const index = workspace().issues.indexOf(issue);
    byId("editor-title").textContent = t("编辑标记 ", "Edit pin ") + number(index);
    controls.note.value = issue.note;
    controls.category.value = issue.kind;
  }

  function render() {
    renderFrames();
    renderMarkers();
    renderIssues();
    renderEditor();
  }

  function changeWorkspace(source) {
    view.source = source;
    view.marking = false;
    view.mode = "lens";
    const issue = selectedIssue();
    view.position = issue ? { x: issue.x, y: issue.y } : { x: 0.5, y: 0.5 };
    render();
  }

  async function frameFromFile(file) {
    const src = URL.createObjectURL(file);
    const image = new Image();
    try {
      image.src = src;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error("Empty image");
      return {
        blob: file,
        name: file.name,
        src,
        width: image.naturalWidth,
        height: image.naturalHeight
      };
    } catch (error) {
      URL.revokeObjectURL(src);
      throw error;
    }
  }

  async function loadFrame(index, file) {
    if (!file) return;
    const request = ++pendingFrames[index];
    const priorSwitch = switchCount;
    await workspaceReady;
    if (request !== pendingFrames[index]) return;
    let nextFrame;
    try {
      nextFrame = await frameFromFile(file);
    } catch {
      if (request === pendingFrames[index]) showMessage(t("这张图片无法载入，请换一张可在浏览器打开的图片。", "That image could not be opened. Choose an image your browser supports."));
      return;
    }
    if (request !== pendingFrames[index]) {
      URL.revokeObjectURL(nextFrame.src);
      return;
    }
    const prior = personal.frames[index];
    personal.frames[index] = nextFrame;
    if (view.source === "personal") render();
    else if (priorSwitch === switchCount) changeWorkspace("personal");
    if (prior) URL.revokeObjectURL(prior.src);
    rememberPersonal();
    const shot = index === 0 ? t("前一镜", "previous shot") : t("后一镜", "next shot");
    showMessage(t("已载入", "Loaded ") + shot + " " + nextFrame.name);
  }

  function pointAt(clientX, clientY) {
    const box = controls.imageArea.getBoundingClientRect();
    if (!box.width || !box.height) return;
    view.position = {
      x: clamp((clientX - box.left) / box.width),
      y: clamp((clientY - box.top) / box.height)
    };
    updateLens();
  }

  function addIssue() {
    if (!view.marking || !workspace().frames.every(Boolean)) return;
    const id = window.crypto?.randomUUID?.() ?? String(Date.now()) + "-" + Math.random();
    workspace().issues.push({ ...view.position, id, kind: "other", note: "" });
    chooseIssue(id);
    showMessage(t("已添加标记。选择类别并填写补拍说明。", "Pin added. Choose a category and add a reshoot note."));
  }

  function changeMode(mode) {
    view.mode = mode;
    if (mode === "side") view.marking = false;
    renderFrames();
  }

  function csvField(value) {
    let text = String(value ?? "");
    if (/^[\t\r\n ]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  function exportIssues() {
    const { frames, issues } = workspace();
    if (!issues.length) return;
    const headings = english ?
      ["Pin", "Category", "Previous shot", "Next shot", "X position", "Y position", "Reshoot note"] :
      ["序号", "类别", "前一镜", "后一镜", "横向位置", "纵向位置", "补拍说明"];
    const table = [headings];
    issues.forEach((issue, index) => {
      table.push([
        number(index), kinds[issue.kind], frames[0]?.name, frames[1]?.name,
        (issue.x * 100).toFixed(1) + "%", (issue.y * 100).toFixed(1) + "%", issue.note
      ]);
    });
    const csv = "\ufeff" + table.map(row => row.map(csvField).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = t("闹鬼剪辑室-补拍清单.csv", "haunted-cut-reshoot-list.csv");
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showMessage(t("已导出 " + issues.length + " 条补拍标记。", "Reshoot list exported."));
  }

  byId("workspace-switch").addEventListener("click", () => {
    switchCount++;
    changeWorkspace(view.source === "demo" ? "personal" : "demo");
  });

  controls.newGroup.addEventListener("click", async () => {
    await workspaceReady;
    if (view.source !== "personal" || controls.newGroupDialog.open) return;
    controls.newGroupDialog.returnValue = "cancel";
    controls.newGroupDialog.showModal();
  });

  controls.newGroupDialog.addEventListener("close", () => {
    if (controls.newGroupDialog.returnValue !== "clear") return;
    pendingFrames[0]++;
    pendingFrames[1]++;
    const oldFrames = personal.frames;
    personal.frames = [null, null];
    personal.issues = [];
    personal.selected = null;
    changeWorkspace("personal");
    oldFrames.forEach(frame => {
      if (frame) URL.revokeObjectURL(frame.src);
    });
    rememberPersonal();
    showMessage(t("已新建空白工作区。", "Ready for a new frame pair."));
  });

  ["a", "b"].forEach((label, index) => {
    const input = byId("file-" + label);
    const dropTarget = byId("drop-" + label);
    byId("pick-" + label).addEventListener("click", () => input.click());
    input.addEventListener("change", () => {
      loadFrame(index, input.files[0]);
      input.value = "";
    });
    dropTarget.addEventListener("dragover", event => {
      event.preventDefault();
      dropTarget.classList.add("is-dragging");
    });
    dropTarget.addEventListener("dragleave", event => {
      if (!dropTarget.contains(event.relatedTarget)) dropTarget.classList.remove("is-dragging");
    });
    dropTarget.addEventListener("drop", event => {
      event.preventDefault();
      dropTarget.classList.remove("is-dragging");
      loadFrame(index, event.dataTransfer.files[0]);
    });
  });

  controls.modeLens.addEventListener("click", () => changeMode("lens"));
  controls.modeSide.addEventListener("click", () => changeMode("side"));
  controls.mark.addEventListener("click", () => {
    view.mode = "lens";
    view.marking = !view.marking;
    renderFrames();
    if (view.marking) controls.imageArea.focus({ preventScroll: true });
  });
  byId("lens-radius").addEventListener("input", event => {
    view.radius = Number(event.target.value);
    updateLens();
  });

  controls.imageArea.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.target.closest(".marker")) return;
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, maxDistance: 0 };
    pointAt(event.clientX, event.clientY);
  });
  controls.imageArea.addEventListener("pointermove", event => {
    const start = pointerStart?.id === event.pointerId ? pointerStart : null;
    if (event.pointerType === "touch" && !start) return;
    pointAt(event.clientX, event.clientY);
    if (start) {
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      start.maxDistance = Math.max(start.maxDistance, distance);
    }
  });
  controls.imageArea.addEventListener("pointerup", event => {
    const start = pointerStart;
    if (!start || start.id !== event.pointerId) return;
    pointerStart = null;
    if (event.target.closest(".marker")) return;
    pointAt(event.clientX, event.clientY);
    const endDistance = Math.hypot(start.x - event.clientX, start.y - event.clientY);
    if (Math.max(start.maxDistance, endDistance) < 12) addIssue();
  });
  controls.imageArea.addEventListener("pointercancel", event => {
    if (pointerStart?.id === event.pointerId) pointerStart = null;
  });
  controls.imageArea.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch" && pointerStart?.id === event.pointerId) pointerStart = null;
  });
  controls.imageArea.addEventListener("keydown", event => {
    if (event.target !== controls.imageArea) return;
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (direction) {
      event.preventDefault();
      view.position.x = clamp(view.position.x + direction[0] * 0.035);
      view.position.y = clamp(view.position.y + direction[1] * 0.035);
      updateLens();
    }
    if (event.key === "Enter" && view.marking) {
      event.preventDefault();
      addIssue();
    }
  });

  controls.category.addEventListener("change", () => {
    const issue = selectedIssue();
    if (!issue) return;
    issue.kind = controls.category.value;
    renderIssues();
    renderMarkers();
    if (view.source === "personal") rememberPersonal();
  });
  controls.note.addEventListener("input", () => {
    const issue = selectedIssue();
    if (!issue) return;
    issue.note = controls.note.value;
    renderIssues();
    if (view.source === "personal") rememberPersonal();
  });
  byId("locate-pin").addEventListener("click", () => {
    const issue = selectedIssue();
    if (!issue) return;
    changeMode("lens");
    chooseIssue(issue.id);
    controls.imageArea.focus();
  });
  byId("remove-pin").addEventListener("click", () => {
    const current = workspace();
    const index = current.issues.findIndex(issue => issue.id === current.selected);
    if (index === -1) return;
    current.issues.splice(index, 1);
    current.selected = (current.issues[index] ?? current.issues[index - 1])?.id ?? null;
    render();
    if (view.source === "personal") rememberPersonal();
    showMessage(t("已删除标记。", "Pin deleted."));
  });
  controls.export.addEventListener("click", exportIssues);

  render();
  const workspaceReady = restorePersonal();
})();
