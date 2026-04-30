const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

const state = {
  aadhaarBase64: "",
  selfieBase64: "",
  stream: null,
};

const stepNodes = Array.from(document.querySelectorAll("#steps li"));

const video = document.getElementById("video");
const aadhaarInput = document.getElementById("aadhaarInput");
const aadhaarPreview = document.getElementById("aadhaarPreview");
const selfiePreview = document.getElementById("selfiePreview");
const canvas = document.getElementById("captureCanvas");
const startCameraBtn = document.getElementById("startCameraBtn");
const captureBtn = document.getElementById("captureBtn");
const retakeBtn = document.getElementById("retakeBtn");
const verifyBtn = document.getElementById("verifyBtn");
const statusText = document.getElementById("statusText");

function setStatus(text, isError = false) {
  statusText.textContent = text;
  statusText.style.color = isError ? "#c32828" : "#5d6b7a";
}

function setCurrentStep(step) {
  stepNodes.forEach((node) => {
    const nodeStep = Number(node.dataset.step);
    node.classList.toggle("active", nodeStep === step);
    node.classList.toggle("done", nodeStep < step);
  });
}

function updateVerifyAvailability() {
  verifyBtn.disabled = !(state.aadhaarBase64 && state.selfieBase64);
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

async function handleAadhaarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!ALLOWED_TYPES.includes(file.type)) {
    setStatus("Invalid file type. Use JPG or PNG.", true);
    aadhaarInput.value = "";
    return;
  }

  if (file.size > MAX_IMAGE_SIZE) {
    setStatus("Aadhaar file too large. Max allowed is 5 MB.", true);
    aadhaarInput.value = "";
    return;
  }

  try {
    const base64 = await readFileAsBase64(file);
    state.aadhaarBase64 = base64;
    aadhaarPreview.src = base64;
    aadhaarPreview.classList.remove("hidden");
    setCurrentStep(2);
    setStatus("Aadhaar uploaded. Open the camera for selfie capture.");
    updateVerifyAvailability();
  } catch (error) {
    setStatus(error.message || "Failed to read Aadhaar image.", true);
  }
}

async function startCamera() {
  try {
    if (state.stream) {
      state.stream.getTracks().forEach((track) => track.stop());
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });

    state.stream = stream;
    video.srcObject = stream;
    await video.play();
    captureBtn.disabled = false;
    setCurrentStep(3);
    setStatus("Align your face inside the oval and capture selfie.");
  } catch (error) {
    setStatus("Camera access denied or unavailable.", true);
  }
}

function captureSelfie() {
  if (!video.videoWidth || !video.videoHeight) {
    setStatus("Camera not ready yet. Try again.", true);
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  state.selfieBase64 = canvas.toDataURL("image/jpeg", 0.92);
  selfiePreview.src = state.selfieBase64;
  selfiePreview.classList.remove("hidden");
  retakeBtn.disabled = false;
  setCurrentStep(4);
  setStatus("Selfie captured. Click Verify Face.");
  updateVerifyAvailability();
}

function retakeSelfie() {
  state.selfieBase64 = "";
  selfiePreview.src = "";
  selfiePreview.classList.add("hidden");
  retakeBtn.disabled = true;
  setCurrentStep(3);
  setStatus("Retake ready. Align your face and capture again.");
  updateVerifyAvailability();
}

function cleanup() {
  if (!state.stream) return;
  state.stream.getTracks().forEach((track) => track.stop());
  state.stream = null;
}

export function getImagePayload() {
  return {
    selfie: state.selfieBase64,
    aadhaar: state.aadhaarBase64,
  };
}

export function setVerificationStep(step) {
  setCurrentStep(step);
}

export function initCameraUI() {
  aadhaarInput.addEventListener("change", handleAadhaarUpload);
  startCameraBtn.addEventListener("click", startCamera);
  captureBtn.addEventListener("click", captureSelfie);
  retakeBtn.addEventListener("click", retakeSelfie);

  window.addEventListener("beforeunload", cleanup);
  setCurrentStep(1);
}

export { setStatus, cleanup };
