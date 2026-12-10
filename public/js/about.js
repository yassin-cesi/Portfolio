async function loadProfile() {
  const photo = document.getElementById("about-photo");
  if (!photo) return;

  try {
    const response = await fetch("/api/profile");
    if (!response.ok) return; // on garde le contenu statique
    const p = await response.json();

    photo.src = p.photoUrl || "doc/pp_profile.png";

    const nameTarget = document.querySelector(".profile-info h2");
    if (nameTarget && p.fullName) nameTarget.textContent = `À propos de moi`;

    const subtitle = document.getElementById("about-subtitle");
    if (subtitle && p.subtitle) subtitle.textContent = `${p.fullName} — ${p.subtitle}`.replace(" — ", " — ");

    const status = document.getElementById("about-status");
    if (status) {
      status.textContent = p.statusBadge || "";
      status.style.display = p.statusBadge ? "inline-block" : "none";
    }

    const bio = document.getElementById("about-bio");
    if (bio && p.bio) {
      bio.querySelectorAll("p").forEach((node) => node.remove());
      p.bio
        .split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim() !== "")
        .forEach((paragraph) => {
          const node = document.createElement("p");
          node.textContent = paragraph.trim();
          bio.insertBefore(node, bio.querySelector(".bio-actions"));
        });
    }

    const github = document.getElementById("about-github");
    if (github && p.githubUrl) github.href = p.githubUrl;

    const linkedin = document.getElementById("about-linkedin");
    if (linkedin && p.linkedinUrl) linkedin.href = p.linkedinUrl;

    const cv = document.getElementById("about-cv");
    if (cv && p.cvUrl) cv.href = p.cvUrl;

    renderSkills(p.skills);
  } catch (error) {
    console.warn("Profil non chargé, contenu statique conservé :", error.message);
  }
}

function renderSkills(skills) {
  const container = document.getElementById("skills-container");
  if (!container || !Array.isArray(skills) || skills.length === 0) return;
  container.innerHTML = "";

  skills.forEach((category) => {
    const block = document.createElement("div");
    block.className = "skills-category";

    const title = document.createElement("h3");
    title.textContent = category.name;
    block.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "skills-grid";

    (category.items || []).forEach((item) => {
      const card = document.createElement("div");
      card.className = "skill-card";

      if (item.iconUrl) {
        const icon = document.createElement("img");
        icon.src = item.iconUrl;
        icon.alt = item.name;
        icon.className = "skill-icon-svg";
        // Les logos sombres (GitHub, Express) ont besoin du filtre inverse
        if (/github|express/i.test(item.name)) icon.classList.add("icon-invert");
        card.appendChild(icon);
      }

      const label = document.createElement("span");
      label.textContent = item.name;
      card.appendChild(label);

      grid.appendChild(card);
    });

    block.appendChild(grid);
    container.appendChild(block);
  });
}

document.addEventListener("DOMContentLoaded", loadProfile);