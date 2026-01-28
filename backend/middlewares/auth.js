const jwt = require("jsonwebtoken");

module.exports = (roles = []) => {
  return (req, res, next) => {
    try {
      // ดึง request header ก่อน เช็คก่อน
      const authHeader = req.headers.authorization;

      // ดึง token ออกมา (ตัด "Bearer " ออก) ตรวจสอบก่อน ว่าค่า
      const authToken = authHeader && authHeader.startsWith('Bearer ')
        //ถ้าค่าเป็นจริง ให้ลบ bearer ออก เพราะ Bearer มี 7 หลัก
        ? authHeader.slice(7)
        //ถ้าไม่ให้เป็น null
        : null;
      // ตรวจสอบ authToken ไม่มี Token   console.log 404
      if (!authToken) {
        console.log('[AUTH] -> 404 missing token')
        return res.status(401).json({
          status: false,
          message: "Missing Token"
        })
      }
      //สร้าง payload มาถอด token ออก 
      const payload = jwt.verify(authToken, process.env.JWT_SECRET);
      console.log('[AUTH] -> verified payload', payload)
      //เช็ค role users ถ้าไม่มีrole กับ role ที่ไม่ได้รับ อนุญาต ถูกไหม
      if (roles.length && !roles.includes(payload.role)) {
        console.log('[AUTH] -> forbidden (role not allowed)', roles, 'got:', payload.role);
        return res.status(403).json({
          status: false,
          message: "Forbidden"
        })
      }

      req.user = payload;
      console.log(req.user)
      return next();

    } catch (e) {
      console.log('[AUTH] -> error', e.message)
      return res.status(401).json({
        status: false,
        message: "Invalid Token"
      })
    }
  }
}