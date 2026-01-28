const router = require("express").Router();
const catController = require("../controllers/category.controller");
const auth = require("../middlewares/auth");


//http://localhost:7000/api/category/list_all
router.get("/list_all", catController.list_all);
//http://localhost:7000/api/category/
router.get("/", catController.get);
//http://localhost:7000/api/category/createCategory 
router.post("/createCategory", catController.createCategory);
// http:localhost:7000/api/category/:id
router.delete("/:id", catController.deleteCategory);
// router.get("/:id", usersController.getUserById);
// router.post("/", usersController.createUser);
router.put("/:id", catController.updateCategory);
// router.delete("/:id", usersController.deleteUser);  





module.exports = router;