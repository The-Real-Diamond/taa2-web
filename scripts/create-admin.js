const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
  const email = process.argv[2] || 'admin@medflow.com';
  const password = process.argv[3] || 'Admin123!';

  const passwordHash = await bcrypt.hash(password, 10);

  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    database: 'medflow',
  });

  try {
    const [result] = await connection.execute(
      `INSERT INTO users (email, password_hash, role, status, email_verified, created_at, updated_at)
       VALUES (?, ?, 'super_admin', 'active', 1, NOW(), NOW())`,
      [email, passwordHash]
    );

    console.log('✅ Super admin created successfully!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`User ID: ${result.insertId}`);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.error('❌ Error: Email already exists');
    } else if (error.code === 'ER_NO_SUCH_TABLE') {
      console.error('❌ Error: Users table does not exist. Please start the API server first to create tables.');
    } else {
      console.error('❌ Error:', error.message);
    }
  } finally {
    await connection.end();
  }
}

createAdmin();
