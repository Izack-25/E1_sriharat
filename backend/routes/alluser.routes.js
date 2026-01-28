const router = require("express").Router();
const allController = require("../controllers/alluser.controller");

router.get("/allusers", allController.allusers);

// ** เพิ่มบรรทัดนี้เพื่อเปิดให้ Login ได้ **
router.post("/login", allController.login);

router.post("/createallUser", allController.createallUser);
router.put("/:id", allController.updateallUser);
router.delete("/:id", allController.deleteallUser);

module.exports = router;