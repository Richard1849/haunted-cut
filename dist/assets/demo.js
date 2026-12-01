(() => {
  "use strict";

  const width = 1440;
  const height = 810;

  function seeded(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function gradient(ctx, x1, y1, x2, y2, stops) {
    const tone = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([offset, color]) => tone.addColorStop(offset, color));
    return tone;
  }

  function rounded(ctx, x, y, w, h, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function haze(ctx, x, y, radius, stops) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stops.forEach(([offset, color]) => glow.addColorStop(offset, color));
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function lensWindow(ctx) {
    const silhouette = new Path2D();
    silhouette.moveTo(755, 481);
    silhouette.lineTo(755, 215);
    silhouette.bezierCurveTo(757, 33, 1244, 33, 1246, 215);
    silhouette.lineTo(1246, 481);
    silhouette.closePath();

    ctx.save();
    ctx.clip(silhouette);
    ctx.fillStyle = gradient(ctx, 740, 49, 1240, 490, [
      [0, "#1d2d37"], [.43, "#536879"], [1, "#263d48"]
    ]);
    ctx.fillRect(738, 48, 520, 445);
    haze(ctx, 1099, 187, 178, [[0, "#f1e8b471"], [.32, "#b3d5d443"], [1, "#a0bed100"]]);
    ctx.fillStyle = "#e1e3c6c4";
    ctx.beginPath();
    ctx.arc(1102, 176, 37, 0, Math.PI * 2);
    ctx.fill();

    const rain = seeded(111);
    ctx.fillStyle = "#20323a";
    for (let x = 731; x < 1268;) {
      const building = 21 + rain() * 28;
      const top = 353 + rain() * 107;
      ctx.fillRect(x, top, building + 4, 494 - top);
      ctx.fillStyle = "#bba46f62";
      if (rain() > .52) ctx.fillRect(x + 8, top + 13, 4, 8);
      ctx.fillStyle = "#20323a";
      x += building;
    }
    ctx.strokeStyle = "#193039a8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1233, 484);
    ctx.bezierCurveTo(1236, 413, 1160, 367, 1196, 283);
    ctx.moveTo(1190, 347);
    ctx.quadraticCurveTo(1144, 339, 1124, 284);
    ctx.moveTo(1195, 376);
    ctx.quadraticCurveTo(1242, 359, 1257, 307);
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let drop = 0; drop < 135; drop++) {
      const x = 734 + rain() * 556;
      const y = 106 + rain() * 371;
      const length = 6 + rain() * 31;
      ctx.strokeStyle = "rgba(208,225,226," + (.07 + rain() * .23) + ")";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - length * .19, y + length);
      ctx.stroke();
    }
    haze(ctx, 1000, 449, 305, [[0, "#d1d5be38"], [1, "#7fa0a800"]]);
    ctx.restore();

    ctx.strokeStyle = "#181d1b";
    ctx.lineWidth = 24;
    ctx.stroke(silhouette);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#71838165";
    ctx.stroke(silhouette);
    ctx.fillStyle = "#242d2a";
    for (const x of [904, 1065]) ctx.fillRect(x, 150, 13, 333);
    ctx.fillRect(752, 276, 497, 13);
    ctx.fillStyle = "#9aab9c42";
    for (const x of [914, 1076]) ctx.fillRect(x, 151, 2, 327);
    ctx.fillRect(753, 277, 497, 2);
    rounded(ctx, 734, 472, 531, 17, 3, "#31372e");
  }

  function tabletop(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 517);
    ctx.lineTo(1440, 508);
    ctx.lineTo(1440, 810);
    ctx.lineTo(0, 810);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = gradient(ctx, 89, 520, 1050, 822, [
      [0, "#4b3323"], [.31, "#7e5638"], [.58, "#493329"], [1, "#232923"]
    ]);
    ctx.fillRect(0, 506, width, 304);
    const random = seeded(974);
    for (let stripe = 0; stripe < 175; stripe++) {
      const x = random() * width;
      const y = 514 + random() * 303;
      ctx.strokeStyle = stripe % 3 ? "#120e0871" : "#ecc6974c";
      ctx.lineWidth = .35 + random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 35, y);
      ctx.bezierCurveTo(x + 6, y - 9, x + 37, y + 6, x + 84 + random() * 154, y - 2);
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#221712a0";
    for (const y of [550, 603, 667, 761]) {
      ctx.beginPath();
      ctx.moveTo(0, y + 18);
      ctx.lineTo(1440, y - 12);
      ctx.stroke();
    }
    haze(ctx, 370, 575, 453, [[0, "#f7c48537"], [1, "#f7c48500"]]);
    ctx.restore();
  }

  function deskLamp(ctx, brighter) {
    haze(ctx, 382, 437, 390, [
      [0, brighter ? "#edac4f79" : "#d58d4142"],
      [.44, brighter ? "#efa34f39" : "#d58d4121"],
      [1, "#e0a25400"]
    ]);
    ctx.fillStyle = "#211b15";
    ctx.beginPath();
    ctx.ellipse(295, 553, 99, 22, -.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gradient(ctx, 197, 551, 389, 543, [[0, "#3e3126"], [.48, "#988062"], [1, "#332b22"]]);
    ctx.beginPath();
    ctx.ellipse(294, 541, 91, 15, -.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = gradient(ctx, 244, 419, 414, 405, [[0, "#3b3027"], [.56, "#ab8054"], [1, "#4f3925"]]);
    ctx.beginPath();
    ctx.moveTo(285, 542);
    ctx.bezierCurveTo(272, 497, 268, 412, 280, 365);
    ctx.quadraticCurveTo(295, 304, 373, 304);
    ctx.stroke();
    ctx.fillStyle = gradient(ctx, 238, 305, 486, 342, [
      [0, "#4c4932"], [.42, "#868265"], [.6, "#9e8962"], [1, "#372b20"]
    ]);
    ctx.beginPath();
    ctx.moveTo(314, 283);
    ctx.quadraticCurveTo(373, 253, 421, 290);
    ctx.lineTo(485, 358);
    ctx.quadraticCurveTo(368, 376, 250, 351);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = brighter ? "#fff1ba" : "#deb676";
    ctx.beginPath();
    ctx.ellipse(368, 354, 114, 11, .02, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = brighter ? "#fff8dfc2" : "#f4d29a80";
    ctx.beginPath();
    ctx.ellipse(362, 354, 55, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function deskProps(ctx, changed) {
    const random = seeded(73);
    ctx.save();
    ctx.translate(1168, 526);
    ctx.rotate(-.085);
    for (let book = 0; book < 3; book++) {
      const x = -book * 14;
      const y = -book * 18;
      rounded(ctx, x, y, 159 + book * 5, 22, 3, ["#302b24", "#524b36", "#353d31"][book]);
      ctx.fillStyle = "#ae947065";
      ctx.fillRect(x + 12, y + 3, 6, 15);
      ctx.fillRect(x + 23, y + 7, 72, 1);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(574, 625);
    ctx.rotate(.18);
    rounded(ctx, -2, 6, 169, 99, 2, "#2a231a70");
    rounded(ctx, 0, 0, 162, 92, 1, "#ccc0a4");
    ctx.fillStyle = gradient(ctx, 0, 6, 151, 87, [[0, "#49606a"], [1, "#5a483a"]]);
    ctx.fillRect(8, 7, 146, 68);
    ctx.fillStyle = "#1b2928c0";
    for (let x = 8; x < 150; x += 15) {
      const peak = 28 + random() * 30;
      ctx.fillRect(x, peak, 8 + random() * 9, 75 - peak);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(changed ? 1070 : 1035, changed ? 639 : 650);
    ctx.rotate(changed ? .19 : -.14);
    rounded(ctx, -7, 4, 175, 80, 2, "#1816128c");
    rounded(ctx, 0, 0, 165, 72, 2, "#baaa8d");
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(83, 47);
    ctx.lineTo(165, 1);
    ctx.strokeStyle = "#726a55";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#824338";
    ctx.beginPath();
    ctx.arc(83, 44, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const cupLight = changed ? "#bc7460" : "#78a391";
    const cupMiddle = changed ? "#865045" : "#416b60";
    const cupDark = changed ? "#492b2b" : "#283d35";
    ctx.save();
    ctx.translate(836, 617);
    ctx.fillStyle = "#170f0bac";
    ctx.beginPath();
    ctx.ellipse(12, 57, 86, 16, -.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 15;
    ctx.strokeStyle = cupDark;
    ctx.beginPath();
    ctx.ellipse(50, 3, 34, 30, .08, -.88, .98);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = cupLight;
    ctx.stroke();
    ctx.fillStyle = gradient(ctx, -52, -42, 58, 51, [
      [0, cupDark], [.28, cupLight], [.68, cupMiddle], [1, cupDark]
    ]);
    ctx.beginPath();
    ctx.moveTo(-53, -48);
    ctx.quadraticCurveTo(-49, 46, -37, 53);
    ctx.quadraticCurveTo(1, 67, 38, 52);
    ctx.quadraticCurveTo(48, 43, 54, -48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cupLight;
    ctx.beginPath();
    ctx.ellipse(0, -48, 54, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#221811";
    ctx.beginPath();
    ctx.ellipse(1, -46, 47, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function filmTexture(ctx) {
    const random = seeded(831);
    const pixels = ctx.getImageData(0, 0, width, height);
    const data = pixels.data;
    for (let index = 0; index < data.length; index += 4) {
      const noise = Math.round((random() - .5) * 18);
      data[index] += noise;
      data[index + 1] += noise;
      data[index + 2] += noise;
    }
    ctx.putImageData(pixels, 0, 0);
    const frame = ctx.createRadialGradient(778, 428, 245, 701, 436, 885);
    frame.addColorStop(0, "#100e0b00");
    frame.addColorStop(.63, "#100d0838");
    frame.addColorStop(1, "#0a0d09d7");
    ctx.fillStyle = frame;
    ctx.fillRect(0, 0, width, height);
  }

  function makeFrame(changed, name) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = gradient(ctx, 0, 266, width, 490, [
      [0, "#201e18"], [.36, "#4e4533"], [.74, "#252f2b"], [1, "#202824"]
    ]);
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#111c1844";
    for (const x of [158, 326, 495, 653, 1295]) ctx.fillRect(x, 0, 8, 523);
    lensWindow(ctx);
    tabletop(ctx);
    deskLamp(ctx, changed);
    deskProps(ctx, changed);
    filmTexture(ctx);
    return { src: canvas.toDataURL("image/jpeg", .88), width, height, name };
  }

  const { translate: t } = window.hauntedCutLocale;

  window.createHauntedCutDemo = () => ({
    frames: [makeFrame(false, t("深夜工作台 · 001", "Night desk · 001")), makeFrame(true, t("深夜工作台 · 002", "Night desk · 002"))],
    issues: [
      { id: "demo-cup", x: 0.58, y: 0.75, kind: "prop", note: t("马克杯由墨绿变成了砖红，补拍时沿用前一镜的墨绿杯。", "The mug changes from green to red. Use the green mug from the previous shot.") },
      { id: "demo-letter", x: 0.76, y: 0.84, kind: "prop", note: t("信封向右滑动并转了方向，把封口转回前一镜的位置。", "The envelope shifts and rotates. Match the seal to its position in the previous shot.") },
      { id: "demo-lamp", x: 0.27, y: 0.46, kind: "light", note: t("后一镜台灯更亮，降低桌面暖光，让反差接回前一镜。", "The lamp is brighter in the second shot. Dim its warm light to match the previous shot.") }
    ],
    selected: "demo-cup"
  });
})();
