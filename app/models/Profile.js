const db = require("../../config/database");

class Profile {
  static async get() {
    const [rows] = await db.query(
      `SELECT FullName, Subtitle, StatusBadge, Bio, PhotoUrl, GithubUrl,
              LinkedinUrl, CvUrl, UpdatedAt
       FROM profile WHERE IdProfile = 1`,
    );
    if (rows.length === 0) return null;

    const p = rows[0];
    const [categories] = await db.query(
      "SELECT IdCategory, Name FROM skill_category ORDER BY SortOrder, IdCategory",
    );
    const [skills] = await db.query(
      "SELECT IdSkill, Name, IconUrl, IdCategory FROM skill ORDER BY SortOrder, IdSkill",
    );

    return {
      fullName: p.FullName,
      subtitle: p.Subtitle,
      statusBadge: p.StatusBadge,
      bio: p.Bio,
      photoUrl: p.PhotoUrl,
      githubUrl: p.GithubUrl,
      linkedinUrl: p.LinkedinUrl,
      cvUrl: p.CvUrl,
      updatedAt: p.UpdatedAt,
      // [{ name: "Languages & Core", items: [{ name: "HTML5", iconUrl: "..." }] }]
      skills: categories.map((c) => ({
        name: c.Name,
        items: skills
          .filter((s) => s.IdCategory === c.IdCategory)
          .map((s) => ({ name: s.Name, iconUrl: s.IconUrl })),
      })),
    };
  }

  static async update(data, connection) {
    const { fullName, subtitle, statusBadge, bio, photoUrl, githubUrl, linkedinUrl, cvUrl } = data;
    await connection.query(
      `INSERT INTO profile
         (IdProfile, FullName, Subtitle, StatusBadge, Bio, PhotoUrl, GithubUrl, LinkedinUrl, CvUrl)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         FullName    = VALUES(FullName),
         Subtitle    = VALUES(Subtitle),
         StatusBadge = VALUES(StatusBadge),
         Bio         = VALUES(Bio),
         PhotoUrl    = VALUES(PhotoUrl),
         GithubUrl   = VALUES(GithubUrl),
         LinkedinUrl = VALUES(LinkedinUrl),
         CvUrl       = VALUES(CvUrl)`,
      [
        fullName,
        subtitle || null,
        statusBadge || null,
        bio,
        photoUrl || null,
        githubUrl || null,
        linkedinUrl || null,
        cvUrl || null,
      ],
    );
  }
}

module.exports = Profile;