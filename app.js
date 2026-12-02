const STORAGE_KEY = "sitestack-hosted-sites-v1";

const starterSites = [
  { name: "LeadCRM_web(V+R)", frontend: "https://leadcrm101.vercel.app/", backend: "https://leadcrm-backend101.onrender.com", database: "mongo", type: "web" },
  { name: "encrypted_chat_web(R+R)", frontend: "https://encriptedtalks.vercel.app/", backend: "https://encrypted-chat-web.onrender.com", database: "mongo", type: "web" },
  { name: "portfoliosite(R+R+R)", frontend: "https://pawankumar.info", backend: "https://pawankumar123backend.onrender.com", database: "mongo+supabase", type: "web" },
  { name: "Resume_app(N+R)", frontend: "https://resumeappfirstone.netlify.app", backend: "https://resumeappfirstone.onrender.com", database: "mongo", type: "web" },
  { name: "skgmobile(N)", frontend: "https://skgmobile.netlify.app", backend: "", database: "neon", type: "web" },
  { name: "ssvsportal(R)", frontend: "https://ssvsportal.onrender.com", backend: "", database: "neon", type: "web" },
  { name: "dddsystem(v)", frontend: "https://dddsystem.vercel.app", backend: "", database: "NONE", type: "web" },
  { name: "openedtrade(RRRRRR)", frontend: "", backend: "", database: "", type: "" }
];

const palette = [
  { bg: "#eeeaff", fg: "#7557df" }, { bg: "#fff0e6", fg: "#d67a42" },
  { bg: "#e7f7ef", fg: "#45a879" }, { bg: "#e9f2ff", fg: "#4b82ca" },
  { bg: "#fff0f3", fg: "#d66c88" }, { bg: "#f1eaff", fg: "#8f68ce" }
];

const grid = document.querySelector("#site-grid");
const searchInput = document.querySelector("#search-input");
const databaseFilter = document.querySelector("#database-filter");
const modalBackdrop = document.querySelector("#modal-backdrop");
const siteForm = document.querySelector("#site-form");
const toast = document.querySelector("#toast");
let sites = loadSites();
let toastTimer;

function loadSites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return starterSites.map((site, index) => ({ ...site, id: `starter-${index}` }));
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved site data is not a list.");
    return parsed.filter(isValidSite);
  } catch (error) {
    console.error("Could not load saved sites:", error);
    return starterSites.map((site, index) => ({ ...site, id: `starter-${index}` }));
  }
}

function isValidSite(site) {
  return site && typeof site.id === "string" && typeof site.name === "string";
}

function saveSites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
    document.querySelector(".sync-indicator").innerHTML = "<i></i> Saved in this browser";
  } catch (error) {
    console.error("Could not save sites:", error);
    document.querySelector(".sync-indicator").textContent = "Could not save changes";
    showToast("Could not save changes in this browser.");
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function initials(name) {
  const clean = name.replace(/\([^)]*\)/g, "").trim();
  const words = clean.split(/[\s_-]+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : clean.slice(0, 2)).toUpperCase();
}

function safeLink(value) {
  if (!value) return "";
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function linkRow(label, value, icon) {
  const href = safeLink(value);
  const content = href
    ? `<a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer" title="${escapeHTML(value)}">${escapeHTML(value.replace(/^https?:\/\//, ""))}</a>`
    : `<span class="link-empty">${value ? "Invalid URL" : "Not added yet"}</span>`;
  return `<div class="link-row"><span class="link-icon">${icon}</span><span>${label}</span>${content}</div>`;
}

function siteCard(site, index) {
  const colors = palette[index % palette.length];
  const projectType = site.type || "Project";
  return `<article class="site-card">
    <div class="card-top">
      <span class="project-avatar" style="background:${colors.bg};color:${colors.fg}">${escapeHTML(initials(site.name))}</span>
      <div class="card-title-wrap">
        <h3 class="card-title" title="${escapeHTML(site.name)}">${escapeHTML(site.name)}</h3>
        <p class="card-subtitle">${escapeHTML(projectType)}</p>
      </div>
      <div class="card-actions">
        <button class="icon-button edit-button" type="button" data-action="edit" data-id="${escapeHTML(site.id)}" aria-label="Edit ${escapeHTML(site.name)}" title="Edit project">✎</button>
        <button class="icon-button delete-button" type="button" data-action="delete" data-id="${escapeHTML(site.id)}" aria-label="Delete ${escapeHTML(site.name)}" title="Delete project">×</button>
      </div>
    </div>
    <div class="card-divider"></div>
    ${linkRow("Frontend", site.frontend, "↗")}
    ${linkRow("Backend", site.backend, "⌘")}
    <div class="card-bottom">
      <span class="database-pill">${escapeHTML(site.database || "No database")}</span>
      <span class="type-pill">${escapeHTML(projectType)}</span>
    </div>
  </article>`;
}

function currentSites() {
  const query = searchInput.value.trim().toLowerCase();
  const database = databaseFilter.value;
  return sites.filter((site) => {
    const matchesQuery = [site.name, site.frontend, site.backend, site.database, site.type]
      .some((value) => String(value || "").toLowerCase().includes(query));
    const matchesDatabase = database === "all" || (site.database || "No database") === database;
    return matchesQuery && matchesDatabase;
  });
}

function updateDatabaseOptions() {
  const selected = databaseFilter.value;
  const databases = [...new Set(sites.map((site) => site.database || "No database"))]
    .sort((a, b) => a.localeCompare(b));
  databaseFilter.replaceChildren(new Option("All databases", "all"));
  databases.forEach((database) => databaseFilter.add(new Option(database, database)));
  databaseFilter.value = databases.includes(selected) ? selected : "all";
}

function render() {
  updateDatabaseOptions();
  const filtered = currentSites();
  grid.innerHTML = filtered.map((site) => siteCard(site, sites.indexOf(site))).join("");
  grid.hidden = filtered.length === 0;
  document.querySelector("#empty-state").hidden = filtered.length !== 0;
  const hasFilters = searchInput.value.trim() || databaseFilter.value !== "all";
  document.querySelector("#empty-title").textContent = hasFilters ? "No matching projects" : "No sites here just yet";
  document.querySelector("#empty-message").textContent = hasFilters
    ? "Try another search or database filter."
    : "Add your first project and keep all its links in one place.";
  document.querySelector("#stat-total").textContent = sites.length;
  document.querySelector("#stat-live").textContent = sites.filter((site) => safeLink(site.frontend)).length;
  document.querySelector("#stat-backend").textContent = sites.filter((site) => safeLink(site.backend)).length;
  document.querySelector("#stat-databases").textContent = new Set(sites.map((site) => site.database).filter(Boolean)).size;
  document.querySelector("#nav-count").textContent = sites.length;
  document.querySelector("#collection-total").textContent = sites.length;
  document.querySelector("#results-label").textContent = `Showing ${filtered.length} of ${sites.length} projects`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openModal(site) {
  siteForm.reset();
  document.querySelector("#form-error").hidden = true;
  document.querySelector("#site-id").value = site ? site.id : "";
  document.querySelector("#modal-title").textContent = site ? "Update project" : "Add a site";
  document.querySelector("#save-button").textContent = site ? "Save changes" : "Add project";
  document.querySelector("#project-name").value = site?.name || "";
  document.querySelector("#frontend-url").value = site?.frontend || "";
  document.querySelector("#backend-url").value = site?.backend || "";
  document.querySelector("#database").value = site?.database || "";
  document.querySelector("#site-type").value = site?.type || "";
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#project-name").focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
}

function normalizeOptionalUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(candidate);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Use a valid http or https URL.");
  return parsed.href;
}

document.querySelectorAll("#top-add, #sidebar-add, #empty-add").forEach((button) => {
  button.addEventListener("click", () => openModal());
});
document.querySelectorAll("#close-modal, #cancel-modal").forEach((button) => button.addEventListener("click", closeModal));
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
  if (event.key === "/" && modalBackdrop.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});
searchInput.addEventListener("input", render);
databaseFilter.addEventListener("change", render);

siteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const errorElement = document.querySelector("#form-error");
  try {
    const id = document.querySelector("#site-id").value;
    const existing = sites.find((site) => site.id === id);
    const updated = {
      id: existing ? existing.id : `site-${crypto.randomUUID()}`,
      name: document.querySelector("#project-name").value.trim(),
      frontend: normalizeOptionalUrl(document.querySelector("#frontend-url").value),
      backend: normalizeOptionalUrl(document.querySelector("#backend-url").value),
      database: document.querySelector("#database").value.trim(),
      type: document.querySelector("#site-type").value.trim()
    };
    if (!updated.name) throw new Error("Add a project name to continue.");
    if (existing) sites = sites.map((site) => site.id === id ? updated : site);
    else sites = [updated, ...sites];
    saveSites();
    render();
    closeModal();
    showToast(existing ? "Project details updated." : "Project added to your collection.");
  } catch (error) {
    errorElement.textContent = error instanceof TypeError ? "Enter a valid URL, including a domain name." : error.message;
    errorElement.hidden = false;
  }
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const site = sites.find((item) => item.id === button.dataset.id);
  if (!site) return;
  if (button.dataset.action === "edit") openModal(site);
  if (button.dataset.action === "delete") {
    if (!window.confirm(`Remove "${site.name}" from your collection?`)) return;
    sites = sites.filter((item) => item.id !== site.id);
    saveSites();
    render();
    showToast("Project removed.");
  }
});

render();
