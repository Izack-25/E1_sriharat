const express = require("express");
const router = express.Router();
const db = require("../db/knex");

// API: บันทึก/แก้ไข คะแนน (Upsert)
router.post("/save-score", async (req, res) => {
  try {
    const { evaluatee_id, evaluator_id, indicator_id, score, notes } = req.body;

    // 1. เช็คก่อนว่าเคยให้คะแนนไปหรือยัง
    const existing = await db("evaluation_results")
      .where({ 
        evaluatee_id: evaluatee_id, 
        indicator_id: indicator_id 
      })
      .first();

    if (existing) {
      // 2a. ถ้ามีแล้ว -> อัปเดต (Update)
      await db("evaluation_results")
        .where({ id: existing.id })
        .update({
          score: score,
          notes: notes,
          evaluator_id: evaluator_id, // อัปเดตคนตรวจล่าสุด
          updated_at: new Date()
        });
    } else {
      // 2b. ถ้ายังไม่มี -> สร้างใหม่ (Insert)
      await db("evaluation_results").insert({
        evaluatee_id,
        evaluator_id,
        indicator_id,
        score,
        notes,
        status: 'draft',
        period_id: 1, // ค่าสมมติ
        topic_id: 1,  // ค่าสมมติ
        created_at: new Date(),
        updated_at: new Date()
      });
    }

    res.json({ status: "success", message: "บันทึกคะแนนเรียบร้อย" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

module.exports = router;