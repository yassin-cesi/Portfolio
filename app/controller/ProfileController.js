const fs = require("fs");
const path = require("path");
const db = require("../../config/database");
const Profile = require("../models/Profile");

// 1. LECTURE PUBLIQUE (page d'accueil)
exports.getProfile = async (req, res) => {
  try {
    const profile = await Profile.get();
    if (!profile) {
      return res.status(404).json({ message: "Profil non configuré." });
    }
    res.status(200).json(profile);
  } catch (error) {
    console.error("Erreur getProfile :", error);
    res.status(500).json({ message: "Erreur lors de la récupération du profil" });
  }
};

// 2. MISE À JOUR (admin)
exports.updateProfile = async (req, res) => {
  const connection = await db.getConnection();
  let replacedPhotoPath = null;

  try {
    const {
      fullName,
      subtitle,
      statusBadge,
      bio,
      githubUrl,
      linkedinUrl,
      cvUrl,
      photoUrl,
      skills,
    } = req.body;

    if (!fullName || !fullName.trim() || !bio || !bio.trim()) {
      return res
        .status(400)
        .json({ message: "Le nom et la biographie sont obligatoires." });
    }

    // Compétences : JSON envoyé par le front
    let skillsData = [];
    if (skills) {
      try {
        skillsData = JSON.parse(skills);
      } catch {
        return res
          .status(400)
          .json({ message: "Format des compétences invalide." });
      }
    }
    if (!Array.isArray(skillsData)) skillsData = [];

    // Photo : nouveau fichier uploadé, sinon on garde l'ancienne URL
    const finalPhotoUrl = req.file
      ? `/images/${req.file.filename}`
      : (photoUrl && photoUrl.trim()) || null;

    // On retient l'ancienne photo pour la supprimer seulement après le commit
    if (req.file && photoUrl && photoUrl.startsWith("/images/")) {
      replacedPhotoPath = path.join(
        __dirname,
        "../../public/images",
        path.basename(photoUrl),
      );
    }

    await connection.beginTransaction();

    await Profile.update(
      { fullName: fullName.trim(), subtitle, statusBadge, bio, photoUrl: finalPhotoUrl,
        githubUrl, linkedinUrl, cvUrl },
      connection,
    );

    // On repart de zéro : le CASCADE vide aussi la table skill
    await connection.query("DELETE FROM skill_category");

    for (let i = 0; i < skillsData.length; i++) {
      const category = skillsData[i];
      if (!category || !category.name || !category.name.trim()) continue;

      const [catResult] = await connection.query(
        "INSERT INTO skill_category (Name, SortOrder) VALUES (?, ?)",
        [category.name.trim(), i],
      );

      const items = Array.isArray(category.items) ? category.items : [];
      for (let j = 0; j < items.length; j++) {
        const item = items[j];
        if (!item || !item.name || !item.name.trim()) continue;

        await connection.query(
          "INSERT INTO skill (Name, IconUrl, IdCategory, SortOrder) VALUES (?, ?, ?, ?)",
          [item.name.trim(), item.iconUrl ? item.iconUrl.trim() : null, catResult.insertId, j],
        );
      }
    }

    await connection.commit();

    // Nettoyage du disque après succès
    if (replacedPhotoPath && fs.existsSync(replacedPhotoPath)) {
      fs.unlinkSync(replacedPhotoPath);
    }

    res.status(200).json({ message: "Profil mis à jour avec succès !" });
  } catch (error) {
    console.error("❌ Erreur updateProfile :", error);
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error("❌ Erreur rollback :", rollbackError);
    }
    res.status(500).json({ message: "Erreur lors de la mise à jour du profil" });
  } finally {
    connection.release();
  }
};