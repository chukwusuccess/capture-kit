// DoD check: modelToSketch produces a valid zip with all required entries.
import JSZip from "jszip";
import assert from "node:assert/strict";
import { createEmptyCapture, type Capture } from "@capture-kit/model";
import { modelToSketch } from "./src/index.ts";

const capture: Capture = {
  ...createEmptyCapture("https://example.com", { width: 400, height: 300, baseURI: "https://example.com/" }),
  nodes: [
    {
      id: "n-0",
      type: "rect",
      box: { x: 10, y: 10, w: 100, h: 50 },
      style: {
        fills: [{ type: "solid", color: { r: 79, g: 70, b: 229, a: 1 } }],
        strokes: [],
        opacity: 1,
        radius: { topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 },
        shadows: [],
      },
    },
    {
      id: "n-1",
      type: "text",
      box: { x: 10, y: 80, w: 200, h: 30 },
      style: { fills: [], strokes: [], opacity: 1, radius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 }, shadows: [] },
      text: {
        content: "Hello Sketch",
        fontFamily: "Helvetica",
        fontSize: 20,
        fontWeight: 700,
        lineHeight: 24,
        letterSpacing: 0,
        align: "left",
        color: { r: 0, g: 0, b: 0, a: 1 },
      },
    },
  ],
};

const blob = await modelToSketch(capture);
assert.ok(blob.size > 0, "empty blob");
const buf = Buffer.from(await blob.arrayBuffer());

const zip = await JSZip.loadAsync(buf);
const names = Object.keys(zip.files);
for (const required of ["document.json", "meta.json", "user.json", "pages/page-1.json"]) {
  assert.ok(names.includes(required), `missing entry: ${required}`);
}

// Each entry parses as JSON with the expected top-level class.
const doc = JSON.parse(await zip.files["document.json"].async("string"));
const meta = JSON.parse(await zip.files["meta.json"].async("string"));
const page = JSON.parse(await zip.files["pages/page-1.json"].async("string"));
assert.equal(doc._class, "document");
assert.equal(meta.app, "com.bohemiancoding.sketch3");
assert.equal(page._class, "page");

const artboard = page.layers[0];
assert.equal(artboard._class, "artboard");
assert.equal(artboard.layers.length, 2, "expected rect + text layers");
assert.equal(artboard.layers[0]._class, "rectangle");
assert.equal(artboard.layers[0].frame.width, 100);
assert.equal(artboard.layers[1]._class, "text");
assert.equal(artboard.layers[1].attributedString.string, "Hello Sketch");

console.log("sketch: zip valid, entries:", names.join(", "));
