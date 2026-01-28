const router = require("express").Router();
const usersController = require("../controllers/auth1.controller");

//http://localhost:7000/api/users/list?code=01
router.post("/login", usersController.login);
//http://localhost:7000/api/users
// router.get("/status", usersController.status);

module.exports = router;