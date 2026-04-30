import { getImagePayload, initCameraUI, setStatus, setVerificationStep } from "./camera.js";

const verifyBtn = document.getElementById("verifyBtn");
const resultCard = document.getElementById("resultCard");
const matchScoreValue = document.getElementById("matchScoreValue");
const statusBadge = document.getElementById("statusBadge");

function setResult({ scorePercent, status }) {
  resultCard.classList.remove("hidden");
  matchScoreValue.textContent = `${scorePercent}%`;
  statusBadge.textContent = status;
  statusBadge.classList.remove("success", "failure");
  statusBadge.classList.add(status === "VERIFIED" ? "success" : "failure");
}

async function verifyFace() {
  const payload = getImagePayload();

  if (!payload.selfie || !payload.aadhaar) {
    setStatus("Upload Aadhaar and capture selfie first.", true);
    return;
  }

  verifyBtn.disabled = true;
  setVerificationStep(5);
  setStatus("Verifying face match. Please wait...");

  try {
    const response = await fetch("/verify-face", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Verification failed.");
    }

    const scorePercent = Number((data.matchScore * 100).toFixed(2));
    setResult({ scorePercent, status: data.status });
    setVerificationStep(6);

    if (data.status === "VERIFIED") {
      setStatus(`Verification successful. Match score: ${scorePercent}%`);
    } else {
      setStatus(`Verification failed. Match score: ${scorePercent}%`, true);
    }
  } catch (error) {
    setStatus(error.message || "Something went wrong while verifying.", true);
  } finally {
    verifyBtn.disabled = false;
  }
}

verifyBtn.addEventListener("click", verifyFace);
initCameraUI();
