const button = document.getElementById("capture") as HTMLButtonElement;
const statusEl = document.getElementById("status")!;

button.addEventListener("click", () => {
  statusEl.textContent = "Capturing…";
  button.disabled = true;
  chrome.runtime.sendMessage({ type: "capture" }, (res) => {
    button.disabled = false;
    if (chrome.runtime.lastError || !res?.ok) {
      statusEl.textContent = `Failed: ${chrome.runtime.lastError?.message ?? res?.error ?? "unknown"}`;
      return;
    }
    statusEl.textContent = "capture.json downloading…";
  });
});
