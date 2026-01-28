const db = require("../db/knex");
exports.list = async(req, res) => { 
  console.log("1] .code:", req.query);
  const {code} = req.query;
  const data = await db("vocational_categories")
  .select('code','name_th')
  .where({code: code});
  console.log('2] data=>',data);
  res.json({ 
    message: 'list Data endpoint',
    data: data
    })
  };

  exports.list_all = async (req, res) => {
  //   async function list(req,res) {
  console.log("1].code:", req.query);
  const { code } = req.query;
  const data = await db("vocational_categories")
  console.log("2].data=>", data);
  res.json({
    message: "list Data endpoint",
    list: data,
  });
};

exports.all_users = async (req, res) => {
  try {
    const { role } = req.query;
    // ถ้าส่ง role เข้ามา → filter ตาม role
    if (role) {
      const users = await db("users")
        .where({ role });
      return res.json({
        message: "filtered by role",
        list: users,   // ← ส่ง array
      });
    }
    // ถ้าไม่ส่ง role → ส่งทั้งหมด
    const all = await db("users");
    res.json({
      message: "all users",
      list: all,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

  // module.exports = {
  //   list,
  // }; 

  exports.status = async(req, res) => { 
  console.log('1] .status:',req.query);
  const {status} = req.query;
  const data = await db('users')
  .select('*')
  .where({status: status});
  console.log('2] data=>',data)
  res.json({ 
    message: 'list Data endpoint',
    data: data
    })
  };

exports.createUser = async (req, res) => { 
console.log('Request Body:', req.body);
const {email, password_hash, name_th, role="evaluatee", department_id, org_group_id} = req.body;
  console.log('Create Data:', req.body);
  try {
    const [data] = await db('users').insert({
    email,
    password_hash,  
    name_th,
    role,
    status: 'active', 
    department_id,
    org_group_id
  })
  console.log('Inserted Data ID:', data);
  res.send({
    status: 'Create endpoint',
    id: data
  })
  } catch (error) {
    res.status(500).json({
      status: 'Error',
      message: error.message
    });
  }
};

exports.updateUser = async (req, res) => { 
   console.log(req.params.id);
   try {
    const data = req.body;
  console.log('Update Data:', req.body);
  const id = req.params.id;
  const updateData = await db('users')
    .where({ id: id })
    .update({ 
      email: data.email,
      name_th: data.name_th,
      role: data.role,
      status: data.status
    });
    console.log('Updated Data Result:', updateData);
    res.status(200).json({
    status: 'Update endpoint',
    id: req.params.id,
    data: updateData
  })
   } catch (error) {
    res.status(500).json({
      status: 'Error',
      message: error.message
    });
   }
};

exports.deleteUser = async(req, res) => { 
   try {
  console.log(req.params.id);
  const id = req.params.id;
  const deleteData = await db('users')
    .where({ id: id })
    .del();
    console.log('Deleted Data Result:', deleteData);  
    res.status(200).json({
    status: 'Delete endpoint',
    id: req.params.id,
    data: deleteData
  })
   } catch (error) {
    res.status(500).json({
      status: 'Error',
      message: error.message
    });  
   }
};