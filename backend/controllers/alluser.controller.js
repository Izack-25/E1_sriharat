// controllers/alluser.controller.js
const db = require("../db/knex");

// 1. ดึงข้อมูลทั้งหมด
exports.allusers = async (req, res) => {
  try {
    const { role } = req.query;
    if (role) {
      const users = await db("users").where({ role });
      return res.json({ message: "filtered by role", list: users });
    }
    const all = await db("users");
    res.json({ message: "all users", list: all });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// 2. ดึงตาม Status
exports.status = async (req, res) => {
  const { status } = req.query;
  const data = await db('users').select('*').where({ status: status });
  res.json({ message: 'list Data endpoint', data: data });
};

// 3. LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Login Attempt:", email, password);

    const [user] = await db("users").where({ email });

    if (!user) {
      return res.status(404).json({ status: "error", message: "ไม่พบผู้ใช้งานนี้" });
    }

    if (user.password_hash !== password) {
      return res.status(401).json({ status: "error", message: "รหัสผ่านไม่ถูกต้อง" });
    }

    res.json({
      status: "success",
      message: "เข้าสู่ระบบสำเร็จ",
      user: {
        id: user.id,
        email: user.email,
        name: user.name_th,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 4. สร้าง User ใหม่
exports.createallUser = async (req, res) => {
    try {
        // รับค่า password ตรงๆ มาจาก Frontend
        const { email, password, name_th, role, department_id, org_group_id } = req.body;

        const plainPassword = password || "123456"; 

        const [id] = await db('users').insert({
            email,
            password_hash: plainPassword,
            name_th,
            role,
            status: 'active',
            department_id,
            org_group_id
        });

        res.json({ status: "success", message: "สร้าง User สำเร็จ", id });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

// 5. แก้ไข User
exports.updateallUser = async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    let updatePayload = {
      email: data.email,
      name_th: data.name_th,
      role: data.role,
      status: data.status,
      department_id: data.department_id,
      org_group_id: data.org_group_id
    };

    if (data.password) {
        updatePayload.password_hash = data.password;
    }

    await db('users').where({ id: id }).update(updatePayload);

    res.json({ status: "success", message: "แก้ไขข้อมูลสำเร็จ" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

// 6. ลบ User
exports.deleteallUser = async (req, res) => {
  try {
    const id = req.params.id;
    await db('users').where({ id: id }).del();
    res.json({ status: "success", message: "ลบข้อมูลสำเร็จ" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};