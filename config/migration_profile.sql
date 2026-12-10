-- Portfolio : onglet « Mon profil ». À exécuter UNE SEULE FOIS.
CREATE TABLE IF NOT EXISTS profile (
  IdProfile   TINYINT      NOT NULL PRIMARY KEY,
  FullName    VARCHAR(120) NOT NULL,
  Subtitle    VARCHAR(255) NULL,
  StatusBadge VARCHAR(255) NULL,
  Bio         TEXT         NOT NULL,
  PhotoUrl    VARCHAR(255) NULL,
  GithubUrl   VARCHAR(255) NULL,
  LinkedinUrl VARCHAR(255) NULL,
  CvUrl       VARCHAR(255) NULL,
  UpdatedAt   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS skill_category (
  IdCategory INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  Name       VARCHAR(80)  NOT NULL,
  SortOrder  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS skill (
  IdSkill    INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  Name       VARCHAR(80)  NOT NULL,
  IconUrl    VARCHAR(255) NULL,
  IdCategory INT          NOT NULL,
  SortOrder  INT          NOT NULL DEFAULT 0,
  CONSTRAINT fk_skill_category FOREIGN KEY (IdCategory)
    REFERENCES skill_category (IdCategory) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO profile
  (IdProfile, FullName, Subtitle, StatusBadge, Bio, PhotoUrl, GithubUrl, LinkedinUrl, CvUrl)
VALUES
  (1, 'Yassin RIAHI',
   'Étudiant en 2ᵉ année de Bachelor Passerelle Ingénieur à CESI Lyon',
   'Recherche d''un stage | 8 à 12 semaines | Développement / Cybersécurité',
   'Je suis un jeune développeur web autodidacte et passionné. En formation au CESI Lyon, je conçois des applications modernes en m''intéressant particulièrement à l''architecture logicielle et à la cybersécurité.\n\nMotivé par des projets concrets, je m''efforce de développer mes compétences en cherchant toujours à y ajouter de nouvelles fonctionnalités.',
   '/doc/pp_profile.png',
   'https://github.com/yassin-cesi',
   'https://www.linkedin.com/in/yassin-riahi-2125171b4/',
   '/doc/CV_YASSIN_RIAHI.docx');

INSERT IGNORE INTO skill_category (IdCategory, Name, SortOrder) VALUES
  (1, 'Languages & Core', 1),
  (2, 'Frameworks & Libraries', 2),
  (3, 'Data & Tools', 3);

INSERT INTO skill (Name, IconUrl, IdCategory, SortOrder) VALUES
  ('HTML5',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',           1, 1),
  ('CSS3',        'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg',             1, 2),
  ('JavaScript',  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', 1, 3),
  ('Python',      'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',         1, 4),
  ('C++',         'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg',   1, 5),
  ('C#',          'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg',         1, 6),
  ('React',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',           2, 1),
  ('Vue.js',      'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg',           2, 2),
  ('Node.js',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',         2, 3),
  ('Express.js',  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg',       2, 4),
  ('ASP.NET Core','https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg', 2, 5),
  ('MySQL',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',           3, 1),
  ('Git & GitHub','https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',         3, 2),
  ('Postman',     'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg',       3, 3),
  ('Figma',       'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',           3, 4),
  ('VSCode',      'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg',         3, 5),
  ('Visual Studio','https://cdn.jsdelivr.net/gh/devicons/devicon/icons/visualstudio/visualstudio-plain.svg',3, 6);