// Bildverkstaden: importera en bild, flytta och zooma den, och rita ovanpå.
import { config } from "../config.js";
import { el, button } from "./dom.js";

export function paintEditor(start, onDone, onCancel) {
  const { width, height } = config.workshop.image;
  const canvas = el("canvas", { className: "paint", width, height });
  const strokes = el("canvas", { width, height });
  const context = canvas.getContext("2d");
  const brush = strokes.getContext("2d");
  const color = el("input", { type: "color", value: "#8e2a1f", ariaLabel: "Penselfärg" });
  const background = el("input", { type: "color", value: "#f4ecd8", ariaLabel: "Bakgrundsfärg" });
  const size = el("input", { type: "range", min: 2, max: 40, value: 8, ariaLabel: "Penselstorlek" });
  const zoom = el("input", { type: "range", min: 100, max: 400, value: 100, ariaLabel: "Zooma bilden" });
  let picture = null,
    x = 0,
    y = 0,
    mode = "draw",
    last = null;

  function draw() {
    context.fillStyle = background.value;
    context.fillRect(0, 0, width, height);
    if (picture) {
      // Bilden fyller alltid hela ytan och kan inte dras utanför den.
      const scale = (Math.max(width / picture.width, height / picture.height) * zoom.value) / 100;
      const w = picture.width * scale,
        h = picture.height * scale;
      x = Math.min(0, Math.max(width - w, x));
      y = Math.min(0, Math.max(height - h, y));
      context.drawImage(picture, x, y, w, h);
    }
    context.drawImage(strokes, 0, 0);
  }

  function open(src) {
    const image = new Image();
    image.onload = () => {
      picture = image;
      x = y = 0;
      zoom.value = 100;
      draw();
    };
    image.src = src;
  }

  const point = event => {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) * width) / box.width,
      y: ((event.clientY - box.top) * height) / box.height
    };
  };
  function move(event) {
    if (!last) return;
    const now = point(event);
    if (mode === "move") {
      x += now.x - last.x;
      y += now.y - last.y;
    } else {
      brush.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";
      brush.strokeStyle = color.value;
      brush.lineWidth = size.value;
      brush.lineCap = "round";
      brush.beginPath();
      brush.moveTo(last.x, last.y);
      brush.lineTo(now.x, now.y);
      brush.stroke();
    }
    last = now;
    draw();
  }
  canvas.onpointerdown = event => {
    canvas.setPointerCapture(event.pointerId);
    last = point(event);
    move(event);
  };
  canvas.onpointermove = move;
  canvas.onpointerup = canvas.onpointercancel = () => {
    last = null;
  };
  zoom.oninput = background.oninput = draw;

  const file = el("input", { type: "file", accept: "image/*", id: "image-file" });
  file.onchange = () => {
    if (!file.files[0]) return;
    const url = URL.createObjectURL(file.files[0]);
    open(url);
  };

  const modes = [
    ["draw", "Pensel"],
    ["erase", "Sudd"],
    ["move", "Flytta bild"]
  ].map(([id, name]) =>
    button(
      name,
      event => {
        mode = id;
        for (const b of modes) b.ariaPressed = String(b === event.target);
      },
      { ariaPressed: String(id === mode) }
    )
  );

  if (start) open(start);
  draw();
  return el(
    "div",
    { className: "row" },
    el("label", {}, "Importera bild: ", file),
    canvas,
    el(
      "div",
      { className: "actions" },
      ...modes,
      button("Rensa", () => {
        picture = null;
        brush.clearRect(0, 0, width, height);
        draw();
      })
    ),
    el(
      "div",
      { className: "actions" },
      el("label", {}, "Färg ", color),
      el("label", {}, "Bakgrund ", background),
      el("label", {}, "Storlek ", size),
      el("label", {}, "Zoom ", zoom)
    ),
    el(
      "div",
      { className: "actions" },
      button("Använd bilden", () => onDone(canvas.toDataURL("image/webp", 0.8)), {
        className: "primary",
        id: "use-image"
      }),
      button("Avbryt", onCancel)
    )
  );
}
