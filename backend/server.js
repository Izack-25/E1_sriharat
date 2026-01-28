const express = require('express')
const db = require('./db/knex')
const app = express()
const port = 7000

app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.get('/health', (req, res) => {
  res.send('OK')
})

app.get('/api/list', async(req, res) => { 
  console.log('1] code:',req.query);
  const {code} = req.query;
  // let data =await db.select('*').from('users')
  // let data =await db('users')
  //let [data] =await db.raw("SELECT code,name_th FROM vocational_categories WHERE code = '"+ code +"'");
  //let [data] =await db.raw("SELECT code,name_th FROM vocational_categories WHERE code = ? ", [code]);
  //let [data] =await db.raw(`SELECT code,name_th FROM vocational_categories WHERE code = ${code}`);
  let [data] =await db('vocational_categories')
  .select('code','name_th')//.where('code', code);
  .where({code: code});
  console.log('2] data=>',data)
  res.json({ 
    message: 'list Data endpoint',
    data: data
    })
  })

  app.get('/api/list1', async(req, res) => { 
  console.log('1] status:',req.query);
  const {status} = req.query;
  let data =await db('users')
  .select('*')
  .where({status: status});
  console.log('2] data=>',data)
  res.json({ 
    message: 'list Data endpoint',
    data: data
    })
  })

  app.get('/api/list2', async(req, res) => { 
  console.log('1] role:',req.query);
  const {role} = req.query;
  let data =await db('users')
  .select('*') 
  .where({role: role});
  console.log('2] data=>',data)
  res.json({ 
    message: 'list Data endpoint',
    data: data
    })
  })

// http://localhost:7000/api/create 
app.post('/api/create',async (req, res) => { 
//INSERT INTO users (`id`, `email`, `password_hash`, `name_th`, `role`, `status`, `department_id`, `org_group_id`, `created_at`, `updated_at`) VALUES (NULL, 'e52568@ctc.com', '$2b$10$dkxE/QAd6Y9O86LDNGsdhOL.Taa15XdRtQesO7MZKZU4AdzMNUmVW', 'e2it', 'evaluator', 'active', '2', '3', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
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
  });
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
 
})

app.put('/api/update/:id',async (req, res) => { 
   console.log(req.params.id);
   //UPDATE users SET email = 'oak44@it.com', name_th = 'alonkorn2', role = 'admin' WHERE `users`.`id` = 10;
   try {
    // const {email, name_th, role,status} = req.body;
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
})

app.delete('/api/delete/:id',async (req, res) => { 

   try {
  console.log(req.params.id);
  //DELETE FROM users WHERE `users`.`id` = 11;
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
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})