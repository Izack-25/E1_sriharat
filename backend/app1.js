// app1.js
const express = require("express");
const app = express();
const db = require("./db/knex");
const cors = require("cors");
const port = 7000;
const path = require("path");

app.use(express.json());
app.use(cors()); // เปิดให้ Frontend เรียก API ได้

// Import Routes
const userRouter = require("./routes/users1.routes");
const authRouter = require("./routes/users1.auth");
// const uploadRouter = require("./routes/upload.routes");
const catRouter = require("./routes/category.routes");
const alluserRouter = require("./routes/alluser.routes");
const uploadRouter = require("./routes/upload1.routes");

app.get("/", (req, res) => {
  res.send("Hello World! CTC");
});

app.get("/health", (req, res) => {
  console.log(req.query);
  res.send({
    status: "OK",
    data: req.query,
  });
});

// Setup Routes
app.use("/api/users", userRouter);
app.use("/api/category", catRouter);
app.use("/api/auth", authRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/alluser", alluserRouter);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/evaluation", require("./routes/evaluation.routes"));
app.use("/api/assignment", require("./routes/assignment.routes"));

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

module.exports = app;