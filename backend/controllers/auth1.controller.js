const db = require("../db/knex");
const bcrypt = require("bcrypt"); //12345678  
const jwt = require("jsonwebtoken");//สร้าง token
//http://localhost:7000/api/auth/login

exports.login = async (req, res) => {   
    const { email, password } = req.body;
    console.log("1]. Login Req.body:", req.body);
    try {
        const [user] = await db("users").where("email", email);
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // ------------------ จุดที่แก้ไข ------------------
        // ของเดิม: ใช้ bcrypt (แต่ DB เราเป็น text ธรรมดาเลย error)
        // const passwordMatch = await bcrypt.compare(password, user.password_hash);
        
        // ของใหม่: เทียบตรงๆ เลย (เฉพาะช่วงทดสอบระบบ)
        if (password !== user.password_hash) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        // -----------------------------------------------

        //สร้าง token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || "testing123",
            { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
        );  
        console.log("2]. User Data:", user);
        res.json({
            message: "Login successful",
            token: token,
            user: {
                id: user.id,
                email: user.email,
                name_th: user.name_th,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({
            status: "Error",
            message: error.message,
        });
    }   
};