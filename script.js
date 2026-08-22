const DATA_URL = "안내서비스_목록.json";

const keywordInput = document.querySelector("#keyword");
const categorySelect = document.querySelector("#category");
const resetButton = document.querySelector("#resetButton");
const serviceList = document.querySelector("#serviceList");
const resultCount = document.querySelector("#resultCount");
const statusMessage = document.querySelector("#statusMessage");

let services = [];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createServiceCard(service) {
  const available = service.온라인안내 === "가능";

  return `
    <article class="service-card">
      <div class="service-card__title">
        <span class="service-id">${escapeHtml(service.서비스ID)}</span>
        <h3 class="service-name">${escapeHtml(service.서비스명)}</h3>
      </div>
      <div>
        <span class="field-label">안내분야</span>
        <span class="category-badge">${escapeHtml(service.안내분야)}</span>
      </div>
      <div class="agency">
        <span class="field-label">소관기관</span>
        <span class="field-value">${escapeHtml(service.소관기관)}</span>
      </div>
      <div>
        <span class="field-label">온라인안내</span>
        <span class="online-badge ${available ? "available" : "unavailable"}">${escapeHtml(service.온라인안내)}</span>
      </div>
      <div>
        <span class="field-label">콜센터</span>
        <a class="phone" href="tel:${escapeHtml(service.콜센터)}">${escapeHtml(service.콜센터)}</a>
      </div>
    </article>`;
}

function renderServices(items) {
  resultCount.textContent = items.length;

  if (items.length === 0) {
    serviceList.innerHTML = "";
    statusMessage.textContent = "검색 조건에 맞는 안내서비스가 없습니다.";
    statusMessage.hidden = false;
    return;
  }

  statusMessage.hidden = true;
  serviceList.innerHTML = items.map(createServiceCard).join("");
}

function applyFilters() {
  const keyword = keywordInput.value.trim().toLocaleLowerCase("ko-KR");
  const category = categorySelect.value;

  const filtered = services.filter((service) => {
    const matchesKeyword = service.서비스명.toLocaleLowerCase("ko-KR").includes(keyword);
    const matchesCategory = !category || service.안내분야 === category;
    return matchesKeyword && matchesCategory;
  });

  renderServices(filtered);
}

function populateCategories() {
  const categories = [...new Set(services.map((service) => service.안내분야))];
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.append(option);
  });
}

async function loadServices() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("JSON 데이터가 배열 형식이 아닙니다.");

    services = data;
    populateCategories();
    renderServices(services);
  } catch (error) {
    console.error("안내서비스 데이터를 불러오지 못했습니다.", error);
    resultCount.textContent = "0";
    statusMessage.innerHTML = "목록을 불러오지 못했습니다.<br><small>로컬 웹서버로 실행했는지 확인해 주세요.</small>";
    statusMessage.hidden = false;
  }
}

keywordInput.addEventListener("input", applyFilters);
categorySelect.addEventListener("change", applyFilters);
resetButton.addEventListener("click", () => {
  keywordInput.value = "";
  categorySelect.value = "";
  applyFilters();
  keywordInput.focus();
});

loadServices();
