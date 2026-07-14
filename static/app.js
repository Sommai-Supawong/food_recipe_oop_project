const state = {
  data: null,
  foods: [],
};

const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("th-TH", {
  maximumFractionDigits: 2,
});

const elements = {};

function getElement(id) {
  if (!elements[id]) {
    elements[id] = document.getElementById(id);
  }
  return elements[id];
}

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function numeric(value) {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
}

function formatMoney(value) {
  return currencyFormatter.format(numeric(value));
}

function formatNumber(value) {
  return numberFormatter.format(numeric(value));
}

function setText(id, value) {
  getElement(id).textContent = safeText(value);
}

function createNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = safeText(text);
  return node;
}

function renderSummary(summary = {}) {
  setText("menu-count", formatNumber(summary.menu_count));
  setText("average-cost", formatMoney(summary.average_cost));
  setText("average-sales", formatMoney(summary.average_sales));
  setText("total-profit", formatMoney(summary.total_profit));
}

function setupCategories(categories = []) {
  const select = getElement("category-filter");
  const currentValue = select.value || "all";
  select.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "ทั้งหมด";
  select.appendChild(allOption);

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = safeText(category);
    option.textContent = safeText(category);
    select.appendChild(option);
  });

  select.value = [...select.options].some((option) => option.value === currentValue) ? currentValue : "all";
}

function getFilteredFoods() {
  const query = getElement("search-input").value.trim().toLocaleLowerCase("th");
  const category = getElement("category-filter").value;
  const sort = getElement("sort-select").value;
  const foods = Array.isArray(state.data?.foods) ? state.data.foods : [];

  const filtered = foods.filter((food) => {
    const name = safeText(food?.name, "");
    const foodCategory = safeText(food?.category, "");
    const matchesQuery = !query || `${name} ${foodCategory}`.toLocaleLowerCase("th").includes(query);
    const matchesCategory = category === "all" || foodCategory === category;
    return matchesQuery && matchesCategory;
  });

  const sorted = [...filtered];
  if (sort === "profit-desc") sorted.sort((a, b) => numeric(b?.profit) - numeric(a?.profit));
  if (sort === "price-asc") sorted.sort((a, b) => numeric(a?.selling_price) - numeric(b?.selling_price));
  if (sort === "cost-asc") sorted.sort((a, b) => numeric(a?.cost_price) - numeric(b?.cost_price));
  if (sort === "name") sorted.sort((a, b) => safeText(a?.name, "").localeCompare(safeText(b?.name, ""), "th"));
  return sorted;
}

function createPriceCell(label, value, isProfit = false) {
  const cell = createNode("div", isProfit ? "price-cell price-cell--profit" : "price-cell");
  cell.append(createNode("span", "", label), createNode("strong", "", formatMoney(value)));
  return cell;
}

function createFoodCard(food, index) {
  const article = createNode("article", "food-card");
  const foodId = numeric(food?.id);

  const top = createNode("div", "food-card__top");
  top.append(
    createNode("span", "food-card__rank", String(index + 1).padStart(2, "0")),
    createNode("span", "category-pill", food?.category),
  );

  const content = createNode("div", "food-card__content");
  content.appendChild(createNode("h3", "", food?.name));

  const ingredientCount = Array.isArray(food?.recipe?.ingredients) ? food.recipe.ingredients.length : 0;
  const margin = `${formatNumber(food?.profit_margin_percent)}%`;
  content.appendChild(createNode("p", "recipe-meta", `${ingredientCount} วัตถุดิบ · กำไร ${margin}`));

  const priceRow = createNode("div", "price-row");
  priceRow.append(
    createPriceCell("ต้นทุน", food?.cost_price),
    createPriceCell("ราคาขาย", food?.selling_price),
    createPriceCell("กำไร", food?.profit, true),
  );
  content.appendChild(priceRow);

  const footer = createNode("div", "food-card__footer");
  const button = createNode("button", "detail-button", "ดูรายละเอียด");
  button.type = "button";
  button.addEventListener("click", () => openModal(foodId));
  footer.appendChild(button);
  content.appendChild(footer);

  article.append(top, content);
  return article;
}

function renderCards() {
  state.foods = getFilteredFoods();
  const grid = getElement("menu-grid");
  const empty = getElement("empty-state");
  setText("result-count", `${formatNumber(state.foods.length)} เมนู`);

  grid.replaceChildren();

  if (!state.foods.length) {
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  const fragment = document.createDocumentFragment();
  state.foods.forEach((food, index) => {
    fragment.appendChild(createFoodCard(food, index));
  });
  grid.appendChild(fragment);
}

function renderBestMenu(foods = []) {
  const best = [...foods].sort((a, b) => numeric(b?.profit) - numeric(a?.profit))[0];
  if (!best) {
    setText("best-menu", "ยังไม่มีข้อมูลเมนู");
    setText("best-menu-description", "ระบบยังไม่พบข้อมูลสำหรับวิเคราะห์กำไร");
    return;
  }

  setText("best-menu", best.name);
  setText(
    "best-menu-description",
    `เมนูนี้มีกำไรต่อจานสูงสุดในข้อมูลปัจจุบัน โดยมีอัตรากำไร ${formatNumber(best.profit_margin_percent)}%`,
  );
  setText("best-cost", formatMoney(best.cost_price));
  setText("best-sale", formatMoney(best.selling_price));
  setText("best-profit", formatMoney(best.profit));
}

function drawProfitChart(foods = []) {
  const canvas = getElement("profit-chart");
  const container = canvas.parentElement;
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const topFoods = [...foods].sort((a, b) => numeric(b?.profit) - numeric(a?.profit)).slice(0, 6);
  if (!topFoods.length) return;

  const maxProfit = Math.max(...topFoods.map((food) => numeric(food?.profit)), 1);
  const labelWidth = Math.min(Math.max(width * 0.34, 94), 160);
  const valueWidth = width < 430 ? 0 : 72;
  const rowHeight = height / topFoods.length;

  ctx.font = '400 12px "Kanit", sans-serif';
  ctx.textBaseline = "middle";

  topFoods.forEach((food, index) => {
    const y = index * rowHeight + rowHeight / 2;
    const barStart = labelWidth;
    const barWidth = Math.max(width - labelWidth - valueWidth - 12, 24);
    const actualWidth = Math.max((barWidth * numeric(food?.profit)) / maxProfit, 8);
    const label = truncateText(ctx, safeText(food?.name), labelWidth - 8);

    ctx.fillStyle = "#6f615c";
    ctx.fillText(label, 0, y);

    ctx.fillStyle = "#f3e4d8";
    roundRect(ctx, barStart, y - 8, barWidth, 16, 8);
    ctx.fill();

    const gradient = ctx.createLinearGradient(barStart, 0, barStart + actualWidth, 0);
    gradient.addColorStop(0, "#e78135");
    gradient.addColorStop(1, "#b73a27");
    ctx.fillStyle = gradient;
    roundRect(ctx, barStart, y - 8, actualWidth, 16, 8);
    ctx.fill();

    if (valueWidth) {
      ctx.fillStyle = "#211815";
      ctx.font = '600 11px "Kanit", sans-serif';
      ctx.fillText(formatMoney(food?.profit).replace("฿", ""), barStart + barWidth + 8, y);
      ctx.font = '400 12px "Kanit", sans-serif';
    }
  });
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let output = text;
  while (output.length > 1 && ctx.measureText(`${output}...`).width > maxWidth) {
    output = output.slice(0, -1);
  }
  return `${output}...`;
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
  const food = state.data?.foods?.find((item) => numeric(item?.id) === id);
  if (!food) return;

  const ingredients = Array.isArray(food?.recipe?.ingredients) ? food.recipe.ingredients : [];
  setText("modal-category", food.category);
  setText("modal-name", food.name);
  setText("modal-recipe-name", food.recipe?.name);
  setText("modal-cost", formatMoney(food.cost_price));
  setText("modal-price", formatMoney(food.selling_price));
  setText("modal-profit", formatMoney(food.profit));
  setText("modal-margin", `${formatNumber(food.profit_margin_percent)}%`);
  setText("ingredient-count", `${formatNumber(ingredients.length)} รายการ`);
  getElement("modal-margin-bar").style.width = `${Math.max(0, Math.min(numeric(food.profit_margin_percent), 100))}%`;

  const tbody = getElement("ingredient-table");
  tbody.replaceChildren();
  const fragment = document.createDocumentFragment();
  ingredients.forEach((item) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const name = createNode("strong", "", item?.name);
    nameCell.appendChild(name);
    row.append(
      nameCell,
      createNode("td", "", `${formatNumber(item?.quantity_used)} ${safeText(item?.unit, "")}`),
      createNode("td", "", `${formatMoney(item?.purchase_price)} / ${formatNumber(item?.purchase_quantity)} ${safeText(item?.unit, "")}`),
      createNode("td", "", formatMoney(item?.cost)),
    );
    fragment.appendChild(row);
  });
  tbody.appendChild(fragment);

  const modal = getElement("food-modal");
  document.body.classList.add("modal-open");
  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
  }
}

function closeModal() {
  const modal = getElement("food-modal");
  if (modal.open) modal.close();
  document.body.classList.remove("modal-open");
}

function showError(error) {
  const grid = getElement("menu-grid");
  grid.replaceChildren();

  const errorCard = createNode("div", "error-card");
  errorCard.append(
    createNode("h3", "", "ไม่สามารถโหลดข้อมูลได้"),
    createNode("p", "", safeText(error?.message, "เกิดข้อผิดพลาดระหว่างโหลดข้อมูล")),
    createNode("p", "", "ตรวจสอบไฟล์ data/menu.json และลองรีเฟรชหน้าเว็บอีกครั้ง"),
  );
  grid.appendChild(errorCard);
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
    showError(error);
  } finally {
    getElement("loading").classList.add("hidden");
  }
}

function bindEvents() {
  getElement("search-input").addEventListener("input", renderCards);
  getElement("category-filter").addEventListener("change", renderCards);
  getElement("sort-select").addEventListener("change", renderCards);
  getElement("modal-close").addEventListener("click", closeModal);
  getElement("food-modal").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeModal();
  });
  getElement("food-modal").addEventListener("close", () => {
    document.body.classList.remove("modal-open");
  });
  window.addEventListener("resize", () => {
    if (state.data) drawProfitChart(state.data.foods);
  });
}

bindEvents();
initialize();
