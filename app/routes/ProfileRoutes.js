const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth.middleware");
const profileController = require("../controller/ProfileController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../../public/images");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  // Nom unique : évite d'écraser une photo existante
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".png";
    cb(null, `profile-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Seuls les fichiers image sont autorisés"), false);
  },
  limits: { fileSize: 3 * 1024 * 1024 },
});

const handlePhoto = (req, res, next) => {
  upload.single("photo")(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "La photo dépasse 3 Mo." });
    }
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
};

router.get("/", profileController.getProfile);
router.put("/", auth, handlePhoto, profileController.updateProfile);

module.exports = router;