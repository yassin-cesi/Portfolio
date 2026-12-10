/* Onglet « Mon profil » : lecture via GET /api/profile, écriture via PUT /api/profile */

function profileHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem("adminToken")}` };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Éditeur de compétences ---------- */

function buildSkillRow(name = "", iconUrl = "") {
  const row = el("div", "skill-item-row");

  const nameInput = el("input");
  nameInput.type = "text";
  nameInput.className = "skill-item-name";
  nameInput.placeholder = "Nom (ex: React)";
  nameInput.value = name;

  const iconInput = el("input");
  iconInput.type = "text";
  iconInput.className = "skill-item-icon";
  iconInput.placeholder = "URL de l'icône (https://cdn.jsdelivr.net/...)";
  iconInput.value = iconUrl;

  const removeBtn = el("button", "btn-remove-row", "✕");
  removeBtn.type = "button";
  removeBtn.title = "Retirer cette compétence";
  removeBtn.addEventListener("click", () => row.remove());

  row.append(nameInput, iconInput, removeBtn);
  return row;
}

function buildCategoryBlock(category = { name: "", items: [] }) {
  const block = el("div", "skill-category-block");

  const header = el("div", "skill-category-header");
  const catInput = el("input");
  catInput.type = "text";
  catInput.className = "skill-cat-name";
  catInput.placeholder = "Nom de la catégorie (ex: Data & Tools)";
  catInput.value = category.name || "";

  const removeCat = el("button", "btn-remove-category", "Supprimer");
  removeCat.type = "button";
  removeCat.addEventListener("click", () => block.remove());
  header.append(catInput, removeCat);

  const items = el("div", "skill-items");
  const list = category.items && category.items.length ? category.items : [{ name: "", iconUrl: "" }];
  list.forEach((item) => items.appendChild(buildSkillRow(item.name, item.iconUrl)));

  const addRow = el("button", "btn-add-skill", "+ Ajouter une compétence");
  addRow.type = "button";
  addRow.addEventListener("click", () => items.appendChild(buildSkillRow()));

  block.append(header, items, addRow);
  return block;
}

function renderSkillsEditor(skills) {
  const container = document.getElementById("skills-editor");
  if (!container) return;
  container.innerHTML = "";
  (skills && skills.length ? skills : [{ name: "", items: [] }]).forEach((cat) =>
    container.appendChild(buildCategoryBlock(cat)),
  );
}

function readSkillsFromDom() {
  const container = document.getElementById("skills-editor");
  if (!container) return [];
  return Array.from(container.querySelectorAll(".skill-category-block"))
    .map((block) => ({
      name: block.querySelector(".skill-cat-name").value.trim(),
      items: Array.from(block.querySelectorAll(".skill-item-row"))
        .map((row) => ({
          name: row.querySelector(".skill-item-name").value.trim(),
          iconUrl: row.querySelector(".skill-item-icon").value.trim(),
        }))
        .filter((item) => item.name !== ""),
    }))
    .filter((cat) => cat.name !== "");
}

/* ---------- Chargement ---------- */

async function fetchProfile() {
  if (!document.getElementById("prof-fullname")) return;

  try {
    const response = await fetch("/api/profile");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const p = await response.json();

    document.getElementById("prof-fullname").value = p.fullName || "";
    document.getElementById("prof-subtitle").value = p.subtitle || "";
    document.getElementById("prof-status").value = p.statusBadge || "";
    document.getElementById("prof-bio").value = p.bio || "";
    document.getElementById("prof-github").value = p.githubUrl || "";
    document.getElementById("prof-linkedin").value = p.linkedinUrl || "";
    document.getElementById("prof-cv").value = p.cvUrl || "";
    document.getElementById("prof-photo").value = "";
    document.getElementById("prof-photo-current").value = p.photoUrl || "";

    const preview = document.getElementById("prof-photo-preview");
    if (preview) {
      if (p.photoUrl) {
        preview.src = p.photoUrl;
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
      }
    }

    renderSkillsEditor(p.skills);
  } catch (error) {
    console.error("Erreur chargement profil :", error);
  }
}

/* ---------- Enregistrement ---------- */

document.getElementById("btn-add-category")?.addEventListener("click", () => {
  document
    .getElementById("skills-editor")
    ?.appendChild(buildCategoryBlock({ name: "", items: [] }));
});

document.getElementById("prof-photo")?.addEventListener("change", (e) => {
  const file = e.target.files[0];
  const preview = document.getElementById("prof-photo-preview");
  if (file && preview) {
    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  }
});

document.getElementById("profile-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const feedback = document.getElementById("profile-response");
  const submitBtn = document.getElementById("btn-profile-submit");

  if (feedback) {
    feedback.innerText = "";
    feedback.style.color = "";
  }
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "Enregistrement...";
  }

  try {
    const formData = new FormData();
    formData.append("fullName", document.getElementById("prof-fullname").value.trim());
    formData.append("subtitle", document.getElementById("prof-subtitle").value.trim());
    formData.append("statusBadge", document.getElementById("prof-status").value.trim());
    formData.append("bio", document.getElementById("prof-bio").value.trim());
    formData.append("githubUrl", document.getElementById("prof-github").value.trim());
    formData.append("linkedinUrl", document.getElementById("prof-linkedin").value.trim());
    formData.append("cvUrl", document.getElementById("prof-cv").value.trim());
    formData.append("photoUrl", document.getElementById("prof-photo-current").value || "");
    formData.append("skills", JSON.stringify(readSkillsFromDom()));

    const photo = document.getElementById("prof-photo").files[0];
    if (photo) formData.append("photo", photo);

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: profileHeaders(),
      body: formData,
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/authentification/login.html";
      return;
    }

    const rawText = await response.text();
    let result = {};
    try {
      result = JSON.parse(rawText);
    } catch {
      console.error("Réponse non-JSON du serveur :", rawText);
    }

    if (response.ok) {
      if (feedback) {
        feedback.innerText = "✨ " + (result.message || "Profil enregistré !");
        feedback.style.color = "#10b981";
      }
      fetchProfile();
    } else if (feedback) {
      feedback.innerText = `❌ Erreur ${response.status} : ${result.message || "enregistrement impossible"}`;
      feedback.style.color = "#ef4444";
    }
  } catch (error) {
    console.error("Erreur envoi profil :", error);
    if (feedback) {
      feedback.innerText = `❌ Erreur réseau : ${error.message}`;
      feedback.style.color = "#ef4444";
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = "Enregistrer mon profil";
    }
  }
});