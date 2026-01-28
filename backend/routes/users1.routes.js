const router = require("express").Router();
const usersController = require("../controllers/users1.controller");
// const auth = require("../middleware/auth");

//http://localhost:7000/api/users/list?code=01
// router.get("/list", usersController.list);
// router.get("/status", usersController.status);
//http://localhost:7000/api/users
// router.get("/list", auth("admin"), usersController.list);
router.get("/list", usersController.list);
// router.get("/:id", usersController.getUserById);
router.post("/", usersController.createUser);
router.put("/:id", usersController.updateUser);
router.delete("/:id", usersController.deleteUser);  
router.get("/list_all", usersController.list_all);
router.get("/all_users", usersController.all_users);

router.get("/category", usersController.list);
router.post("/", usersController.list);

module.exports = router;