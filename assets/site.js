const printButton = document.querySelector("[data-print]");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
}

const overlap = document.querySelector("[data-overlap]");
const adjustment = document.querySelector("[data-adjustment]");
if (overlap && adjustment) {
  const updateAdjustment = () => {
    const total = Number(overlap.max);
    const shared = overlap.valueAsNumber;
    const correction = Math.sqrt((total - shared) / (total * shared));
    adjustment.value = correction.toFixed(3);
    document.querySelector("[data-shared]").textContent = String(shared);
  };
  overlap.addEventListener("input", updateAdjustment);
  updateAdjustment();
}
