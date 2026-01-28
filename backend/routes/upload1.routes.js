const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs"); // จำเป็นสำหรับลบไฟล์
const db = require("../db/knex");

// --------------------------------------------------------
// 1. ตั้งค่า Multer (ที่เก็บไฟล์)
// --------------------------------------------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); 
  },
  filename: function (req, file, cb) {
    // ตั้งชื่อไฟล์ใหม่: เวลาปัจจุบัน + นามสกุลไฟล์เดิม
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// --------------------------------------------------------
// 2. API: POST อัปโหลดไฟล์ (Evaluatee ใช้)
// --------------------------------------------------------
router.post("/evidence/:userId", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: "error", message: "กรุณาเลือกไฟล์" });
    }

    const userId = req.params.userId;
    const file = req.file;

    // เตรียมข้อมูลลงตาราง attachments
    const attachmentData = {
      evaluatee_id: userId,
      file_name: file.originalname,
      storage_path: "uploads/" + file.filename, 
      mime_type: file.mimetype,
      size_bytes: file.size,
      created_at: new Date(),
      period_id: 1, 
      indicator_id: 1,
      evidence_type_id: 1
    };

    const [id] = await db("attachments").insert(attachmentData);

    res.json({ status: "success", message: "อัปโหลดสำเร็จ", data: { id, path: attachmentData.storage_path } });

  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

// --------------------------------------------------------
// 3. API: GET ดึงรายชื่อไฟล์ (Evaluator & Evaluatee ใช้) ***(ส่วนที่น่าจะหายไป)***
// --------------------------------------------------------
router.get("/evidence/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // ดึงข้อมูลจากตาราง attachments
    const files = await db("attachments")
      .where({ evaluatee_id: userId })
      .orderBy("created_at", "desc");

    // แปลง path ให้เป็น full url
    const fileList = files.map(f => ({
      ...f,
      url: `http://localhost:7000/${f.storage_path.replace(/\\/g, '/')}` 
    }));

    res.json({ status: "success", data: fileList });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

// --------------------------------------------------------
// 4. API: DELETE ลบไฟล์ (Evaluatee ใช้)
// --------------------------------------------------------
router.delete("/evidence/:fileId", async (req, res) => {
  try {
    const fileId = req.params.fileId;

    // หาชื่อไฟล์ก่อนลบ
    const file = await db("attachments").where({ id: fileId }).first();
    if (!file) {
      return res.status(404).json({ status: "error", message: "ไม่พบไฟล์" });
    }

    // ลบไฟล์จริงออกจากเครื่อง
    const filePath = path.join(__dirname, "../", file.storage_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // ลบออกจาก Database
    await db("attachments").where({ id: fileId }).del();

    res.json({ status: "success", message: "ลบไฟล์สำเร็จ" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

module.exports = router;