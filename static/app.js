const state = { data: null, foods: [] };

const money = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
});

const number = new Intl.NumberFormat("th-TH", { maximumFractionDigits: 2 });

function foodIcon(food) {
  const name = food.name;
  if (name.includes("ต้มยำ") || name.includes("แกง")) return "🍲";
  if (name.includes("เส้น") || name.includes("ราดหน้า") || name.includes("ซีอิ๊ว")) return "🍜";
  if (name.includes("กุ้ง") || name.includes("ทะเล") || name.includes("ปลาหมึก")) return "🦐";
  if (name.includes("ไก่")) return "🍗";
  if (name.includes("หมู")) return "🥩";
  if (name.includes("ไข่")) return "🍳";
  return "🍛";
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function renderSummary(summary) {
  setText("menu-count", number.format(summary.menu_count));
  setText("average-cost", money.format(summary.average_cost));
  setText("average-sales", money.format(summary.average_sales));
  setText("total-profit", money.format(summary.total_profit));
  setText("hero-cost", money.format(summary.average_cost));
  setText("hero-profit", money.format(summary.average_profit));
}

function setupCategories(categories) {
  const select = document.getElementById("category-filter");
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

function filteredFoods() {
  const query = document.getElementById("search-input").value.trim().toLocaleLowerCase("th");
  const category = document.getElementById("category-filter").value;
  const sort = document.getElementById("sort-select").value;

  const foods = state.data.foods.filter((food) => {
    const matchesQuery = !query || `${food.name} ${food.category}`.toLocaleLowerCase("th").includes(query);
    const matchesCategory = category === "all" || food.category === category;
    return matchesQuery && matchesCategory;
  });

  const sorted = [...foods];
  if (sort === "profit-desc") sorted.sort((a, b) => b.profit - a.profit);
  if (sort === "price-asc") sorted.sort((a, b) => a.selling_price - b.selling_price);
  if (sort === "cost-asc") sorted.sort((a, b) => a.cost_price - b.cost_price);
  if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "th"));
  return sorted;
}

function cardTemplate(food, index) {
  const margin = number.format(food.profit_margin_percent);
  return `
    <article class="food-card" tabindex="0" role="button" data-food-id="${food.id}" aria-label="ดูรายละเอียด ${food.name}">
      <div class="food-visual">
        <span class="food-rank">${String(index + 1).padStart(2, "0")}</span>
        <span class="food-emoji">${foodIcon(food)}</span>
      </div>
      <div class="food-body">
        <span class="category-pill">${food.category}</span>
        <h3>${food.name}</h3>
        <span class="recipe-count">${food.recipe.ingredients.length} วัตถุดิบ · กำไร ${margin}%</span>
        <div class="price-row">
          <div class="price-cell"><span>ต้นทุน</span><strong>${money.format(food.cost_price)}</strong></div>
          <div class="price-cell"><span>ราคาขาย</span><strong>${money.format(food.selling_price)}</strong></div>
          <div class="price-cell profit"><span>กำไร</span><strong>${money.format(food.profit)}</strong></div>
        </div>
        <div class="card-action"><span>ดูสูตรอาหาร</span><i>→</i></div>
      </div>
    </article>`;
}

function renderCards() {
  state.foods = filteredFoods();
  const grid = document.getElementById("menu-grid");
  const empty = document.getElementById("empty-state");
  setText("result-count", `${number.format(state.foods.length)} เมนู`);

  if (!state.foods.length) {
    grid.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = state.foods.map(cardTemplate).join("");
  grid.querySelectorAll(".food-card").forEach((card) => {
    const open = () => openModal(Number(card.dataset.foodId));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

function renderBestMenu(foods) {
  const best = [...foods].sort((a, b) => b.profit - a.profit)[0];
  if (!best) return;
  setText("best-menu", best.name);
  setText("best-menu-description", `เป็นเมนูที่มีกำไรต่อจานสูงสุด ${number.format(best.profit_margin_percent)}% จากข้อมูลปัจจุบัน`);
  setText("best-cost", money.format(best.cost_price));
  setText("best-sale", money.format(best.selling_price));
  setText("best-profit", money.format(best.profit));
}

function drawProfitChart(foods) {
  const canvas = document.getElementById("profit-chart");
  const container = canvas.parentElement;
  const ratio = window.devicePixelRatio || 1;
  const width = container.clientWidth;
  const height = container.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  const top = [...foods].sort((a, b) => b.profit - a.profit).slice(0, 6);
  if (!top.length) return;

  const max = Math.max(...top.map((item) => item.profit));
  const left = 124;
  const right = 46;
  const topPad = 10;
  const rowHeight = (height - 20) / top.length;
  ctx.font = "12px Tahoma";
  ctx.textBaseline = "middle";

  top.forEach((item, index) => {
    const y = topPad + index * rowHeight + rowHeight / 2;
    const barWidth = ((width - left - right) * item.profit) / max;

    ctx.fillStyle = "#72645f";
    const label = item.name.length > 17 ? `${item.name.slice(0, 16)}…` : item.name;
    ctx.fillText(label, 0, y);

    const gradient = ctx.createLinearGradient(left, 0, left + barWidth, 0);
    gradient.addColorStop(0, "#f47621");
    gradient.addColorStop(1, "#d9232e");
    ctx.fillStyle = "#f6ebe4";
    roundRect(ctx, left, y - 8, width - left - right, 16, 8);
    ctx.fill();
    ctx.fillStyle = gradient;
    roundRect(ctx, left, y - 8, Math.max(barWidth, 12), 16, 8);
    ctx.fill();

    ctx.fillStyle = "#2c1e1a";
    ctx.font = "bold 11px Tahoma";
    ctx.fillText(`${number.format(item.profit)} ฿`, width - right + 5, y);
    ctx.font = "12px Tahoma";
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function openModal(id) {
  const food = state.data.foods.find((item) => item.id === id);
  if (!food) return;

  setText("modal-icon", foodIcon(food));
  setText("modal-category", food.category);
  setText("modal-name", food.name);
  setText("modal-recipe-name", food.recipe.name);
  setText("modal-cost", money.format(food.cost_price));
  setText("modal-price", money.format(food.selling_price));
  setText("modal-profit", money.format(food.profit));
  setText("modal-margin", `${number.format(food.profit_margin_percent)}%`);
  setText("ingredient-count", `${food.recipe.ingredients.length} รายการ`);
  document.getElementById("modal-margin-bar").style.width = `${Math.min(food.profit_margin_percent, 100)}%`;

  document.getElementById("ingredient-table").innerHTML = food.recipe.ingredients.map((item) => `
    <tr>
      <td><strong>${item.name}</strong></td>
      <td>${number.format(item.quantity_used)} ${item.unit}</td>
      <td>${money.format(item.purchase_price)} / ${number.format(item.purchase_quantity)} ${item.unit}</td>
      <td>${money.format(item.cost)}</td>
    </tr>`).join("");

  const modal = document.getElementById("food-modal");
  if (typeof modal.showModal === "function") modal.showModal();
}

function closeModal() {
  const modal = document.getElementById("food-modal");
  if (modal.open) modal.close();
}

async function initialize() {
  try {
    const response = await fetch("/api/data", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.error) throw new Error(data.error);

    state.data = data;
    renderSummary(data.summary);
    setupCategories(data.categories);
    renderCards();
    renderBestMenu(data.foods);
    drawProfitChart(data.foods);
  } catch (error) {
    console.error(error);
    document.getElementById("menu-grid").innerHTML = `
      <div class="error-card"><h3>ไม่สามารถโหลดข้อมูลได้</h3><p>${error.message}</p><p>ตรวจสอบไฟล์ data/menu.json แล้วรีเฟรชหน้าเว็บ</p></div>`;
  } finally {
    document.getElementById("loading").classList.add("hidden");
  }
}

["search-input", "category-filter", "sort-select"].forEach((id) => {
  document.getElementById(id).addEventListener(id === "search-input" ? "input" : "change", renderCards);
});

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("food-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeModal();
});
window.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
window.addEventListener("resize", () => { if (state.data) drawProfitChart(state.data.foods); });

initialize();
