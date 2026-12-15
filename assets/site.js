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

const hero = document.querySelector(".hero");
if (hero) {
  const button = hero.querySelector(".motion");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const setMotion = (playing) => {
    hero.classList.toggle("paused", !playing);
    if (playing) hero.classList.add("moving");
    const label = playing ? button.dataset.pause : button.dataset.play;
    button.title = label;
    button.setAttribute("aria-label", label);
  };
  setMotion(!reduced.matches);
  button.hidden = false;
  button.addEventListener("click", () => setMotion(hero.classList.contains("paused")));
}

const explorer = document.querySelector(".explore");
if (explorer) {
  const canvas = explorer.querySelector("canvas");
  const context = canvas.getContext("2d");
  const dataset = explorer.querySelector("select");
  const range = explorer.querySelector("input");
  const count = explorer.querySelector("output");
  const readout = explorer.querySelector(".readout");
  const colors = ["#245786", "#e15110"];
  const tables = document.querySelectorAll(".sweep table");
  let table;
  let rows;

  function drawChart() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.scale(scale, scale);
    const left = 44;
    const right = width - 12;
    const bottom = height - 23;
    const x = value => left + (right-left) * (value-rows[0].size) / (rows[rows.length-1].size-rows[0].size);
    const y = value => bottom - (bottom-12) * value / 100;
    const selected = range.valueAsNumber;
    context.font = "12px Arial, sans-serif";
    context.fillStyle = "#38516b";
    context.textAlign = "right";
    for (let tick = 0; tick <= 100; tick += 25) {
      context.fillText(tick + "%", left - 8, y(tick) + 4);
      context.fillStyle = "#c8d9e7";
      context.fillRect(left, y(tick), right-left, 1);
      context.fillStyle = "#38516b";
    }
    context.fillText(rows[rows.length-1].label, right, height-3);
    context.textAlign = "left";
    context.fillText(rows[0].label, left, height-3);
    context.fillStyle = "#324d6b66";
    context.fillRect(x(rows[selected].size), 12, 1, bottom-12);
    colors.forEach((color, series) => {
      context.strokeStyle = color;
      context.lineWidth = 2.4;
      context.beginPath();
      for (const row of rows) context.lineTo(x(row.size), y(row.scores[series]));
      context.stroke();
      rows.forEach((row, i) => {
        context.beginPath();
        context.arc(x(row.size), y(row.scores[series]), i === selected ? 5 : 2.5, 0, Math.PI*2);
        context.fillStyle = i === selected ? "white" : color;
        context.fill();
        context.stroke();
      });
    });
  }

  function showPoint() {
    const row = rows[range.valueAsNumber];
    count.value = row.label;
    range.setAttribute("aria-valuetext", row.label);
    readout.replaceChildren();
    row.scores.forEach((score, i) => {
      const item = document.createElement("span");
      const dot = document.createElement("i");
      dot.style.backgroundColor = colors[i];
      item.append(dot, table.tHead.rows[0].cells[i+1].textContent + " " + score.toFixed(2) + "%");
      readout.append(item);
    });
    drawChart();
  }

  function selectData() {
    table = document.getElementById(dataset.value);
    tables.forEach(item => item.hidden = item !== table);
    rows = Array.from(table.tBodies[0].rows, row => {
      const label = row.cells[0].textContent;
      const scores = [1,2].map(index => parseFloat(row.cells[index].textContent));
      return { label, size: Number(label.replaceAll(",", "")), scores };
    });
    range.max = rows.length - 1;
    range.value = range.max;
    showPoint();
  }

  if (context) {
    explorer.hidden = false;
    document.querySelector(".sweep details").open = false;
    selectData();
    range.addEventListener("input", showPoint);
    dataset.addEventListener("change", selectData);
    new ResizeObserver(drawChart).observe(canvas);
  }
}
