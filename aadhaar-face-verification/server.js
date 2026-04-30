const express = require("express");
const path = require("path");
const fs = require("fs/promises");
const os = require("os");
const faceapi = require("@vladmandic/face-api");
const canvas = require("canvas");

const { Canvas, Image, ImageData, createCanvas, loadImage } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

const app = express();
const PORT = process.env.PORT || 3000;
const MODELS_DIR = path.join(__dirname, "models");
const MAX_BASE64_BYTES = 5 * 1024 * 1024;
const MATCH_THRESHOLD = 0.6; // similarity threshold

app.use(express.json({ limit: "12mb" }));
app.use(express.static(__dirname));

let modelsLoaded = false;

async function loadFaceModels() {
  if (modelsLoaded) return;

  await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODELS_DIR);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(MODELS_DIR);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(MODELS_DIR);
  modelsLoaded = true;
}

function parseBase64Image(dataUri, label) {
  if (typeof dataUri !== "string" || dataUri.length < 100) {
    throw new Error(`${label} image is missing or invalid.`);
  }

  const match = dataUri.match(/^data:(image\/(?:jpeg|jpg|png));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error(`${label} must be base64 JPG or PNG data URI.`);
  }

  const mimeType = match[1].toLowerCase();
  const rawBase64 = match[2];
  const buffer = Buffer.from(rawBase64, "base64");

  if (!buffer.length || buffer.length > MAX_BASE64_BYTES) {
    throw new Error(`${label} exceeds 5MB limit or is empty.`);
  }

  const ext = mimeType.includes("png") ? "png" : "jpg";
  return { buffer, ext };
}

async function detectLargestFaceDescriptor(imagePath) {
  const image = await loadImage(imagePath);
  const c = createCanvas(image.width, image.height);
  const ctx = c.getContext("2d");
  ctx.drawImage(image, 0, 0);

  const detections = await faceapi
    .detectAllFaces(c, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.45 }))
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (!detections || detections.length === 0) {
    throw new Error(`No face detected in ${path.basename(imagePath)}.`);
  }

  const best = detections.reduce((max, curr) => {
    const currArea = curr.detection.box.width * curr.detection.box.height;
    const maxArea = max.detection.box.width * max.detection.box.height;
    return currArea > maxArea ? curr : max;
  });

  return {
    descriptor: best.descriptor,
    box: best.detection.box,
    sourceCanvas: c,
  };
}

async function cropFaceToFile(sourceCanvas, box, outPath) {
  const width = Math.max(1, Math.floor(box.width));
  const height = Math.max(1, Math.floor(box.height));
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));

  const outCanvas = createCanvas(width, height);
  const outCtx = outCanvas.getContext("2d");
  outCtx.drawImage(sourceCanvas, x, y, width, height, 0, 0, width, height);

  const pngBuffer = outCanvas.toBuffer("image/png");
  await fs.writeFile(outPath, pngBuffer);
}

app.post("/verify-face", async (req, res) => {
  let tempDir = "";

  try {
    await loadFaceModels();

    const selfieInput = parseBase64Image(req.body?.selfie, "Selfie");
    const aadhaarInput = parseBase64Image(req.body?.aadhaar, "Aadhaar");

    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "aadhaar-face-"));
    const selfiePath = path.join(tempDir, `selfie.${selfieInput.ext}`);
    const aadhaarPath = path.join(tempDir, `aadhaar.${aadhaarInput.ext}`);
    const aadhaarFacePath = path.join(tempDir, "aadhaar-face.png");

    await fs.writeFile(selfiePath, selfieInput.buffer);
    await fs.writeFile(aadhaarPath, aadhaarInput.buffer);

    const selfieData = await detectLargestFaceDescriptor(selfiePath);
    const aadhaarData = await detectLargestFaceDescriptor(aadhaarPath);

    // Requirement: extract/crop Aadhaar face automatically.
    await cropFaceToFile(aadhaarData.sourceCanvas, aadhaarData.box, aadhaarFacePath);

    const distance = faceapi.euclideanDistance(selfieData.descriptor, aadhaarData.descriptor);
    const similarity = Math.max(0, 1 - distance);
    const status = similarity > MATCH_THRESHOLD ? "VERIFIED" : "NOT_VERIFIED";

    return res.json({
      matchScore: Number(similarity.toFixed(4)),
      status,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Face verification failed.",
    });
  } finally {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, async () => {
  try {
    await loadFaceModels();
    console.log(`Aadhaar face verification server running on http://localhost:${PORT}`);
  } catch (error) {
    console.error("Failed to load face-api models:", error.message);
    console.error("Download models into /models before using this module.");
  }
});
