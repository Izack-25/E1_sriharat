const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db/knex");
const e = require("express");
const ctrl = require("../controllers/upload.controller");
// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    console.log("Uploading file:", file.originalname);
    console.log("Uploading to directory:", path.join(__dirname, "../uploads"));
    console.log("Current __dirname:", __dirname);
    const uploadDir = path.join(__dirname, "../uploads");
    console.log("Resolved uploadDir:", uploadDir);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-E1#2568-" + file.originalname);
  },
});
const upload = multer({ storage: storage });
// router.post("/file", upload.single("file"), ctrl.upload.controller);
//http://localhost:7000/api/upload/file

router.post("/file", upload.single("file"), async (req, res) => {
    console.log("req=",req.file);
  try {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }
    const { period_id, evaluatee_id, indicator_id, evidence_type_id } =
      req.body;
    const id = await db("attachments").insert({
      period_id: Number(period_id),
      evaluatee_id: evaluatee_id,
      indicator_id: Number(indicator_id),
      evidence_type_id: Number(evidence_type_id),
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      size_bytes: req.file.size,
      storage_path: req.file.path,
    });
    res.send({
      message: "File uploaded successfully.",
      fileInfo: req.file,
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message,
    });
  }
});
module.exports = router;