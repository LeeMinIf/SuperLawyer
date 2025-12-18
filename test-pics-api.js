const mysql = require('mysql2/promise');

async function testPicsAPI() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'super_lawyer'
  });

  try {
    const companyId = 2; // Asiah & Hisam

    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        d.name AS department
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
        AND u.role IN ('PIC', 'Manager')
        AND u.isActive = TRUE
      ORDER BY d.name, u.name ASC
    `;

    const [pics] = await connection.execute(sql, [companyId]);

    console.log('Total PICs found:', pics.length);
    console.log('\nAll PICs:');
    pics.forEach(pic => {
      console.log(`  - ${pic.name} (${pic.role}) - ${pic.department}`);
    });

    console.log('\n\nConveyancing PICs only:');
    const conveyancingPics = pics.filter(p => p.department === 'Conveyancing');
    conveyancingPics.forEach(pic => {
      console.log(`  - ${pic.name} (${pic.role}) - ${pic.department}`);
    });

    console.log('\n\nTransformed data (as API returns):');
    const transformed = pics.map(pic => ({
      id: pic.id,
      name: pic.name,
      email: pic.email,
      role: pic.role,
      department: pic.department || 'Unassigned',
    }));
    console.log(JSON.stringify(transformed, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await connection.end();
  }
}

testPicsAPI();
