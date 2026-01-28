const express = require("express");
const router = express.Router();
const db = require("../db/knex");

// 1. (Admin ใช้) API จับคู่: รับ evaluator_id และ list ของ evaluatee_ids
router.post("/assign", async (req, res) => {
  try {
    const { evaluator_id, evaluatee_ids } = req.body; // evaluatee_ids เป็น Array [4, 5, 6]

    // ลบการจับคู่เก่าของ Evaluator คนนี้ออกก่อน (เพื่อ Reset การจับคู่ใหม่)
    await db("assignments").where({ evaluator_id }).del();

    if (evaluatee_ids && evaluatee_ids.length > 0) {
      
      // 1. ดึงข้อมูล User ของคนที่เราเลือกมา เพื่อเอา department_id
      const selectedUsers = await db("users").whereIn("id", evaluatee_ids);
      
      // 2. เตรียมข้อมูลสำหรับ Insert ลงตาราง assignments (ตามโครงสร้างในรูปภาพ)
      const rows = selectedUsers.map(user => ({
        evaluator_id: evaluator_id,
        evaluatee_id: user.id,
        dept_id: user.department_id, // ดึงจากตาราง users มาใส่
        period_id: 1,                // กำหนดค่า default เป็น 1 (หรือรับมาจาก frontend ถ้ามีระบบเลือกปี)
        created_at: new Date()
      }));
      
      // 3. บันทึกลงฐานข้อมูล
      await db("assignments").insert(rows);
    }

    res.json({ status: "success", message: "บันทึกการจับคู่สำเร็จ" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

// 2. (Evaluator ใช้) API ดึงรายชื่อคนที่เราต้องตรวจ
router.get("/my-evaluatees/:evaluatorId", async (req, res) => {
  try {
    const evaluatorId = req.params.evaluatorId;

    // Join ตาราง assignments กับ users เพื่อดึงชื่อและข้อมูลคนถูกประเมิน
    const list = await db("assignments")
      .join("users", "assignments.evaluatee_id", "users.id")
      .where("assignments.evaluator_id", evaluatorId)
      .select("users.*"); // เลือกข้อมูล User ทั้งหมด

    res.json({ status: "success", list: list });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

module.exports = router;