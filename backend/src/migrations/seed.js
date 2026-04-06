const bcrypt = require('bcryptjs');
const { db } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const seed = async () => {
  const hashedPassword = await bcrypt.hash('Password@123', 12);

  db.exec(`DELETE FROM notifications; DELETE FROM appointments; DELETE FROM office_slots; DELETE FROM faculty; DELETE FROM students; DELETE FROM users;`);

  const adminId = uuidv4();
  const fac1UserId = uuidv4(); const fac2UserId = uuidv4(); const fac3UserId = uuidv4();
  const stu1UserId = uuidv4(); const stu2UserId = uuidv4();
  const fac1Id = uuidv4(); const fac2Id = uuidv4(); const fac3Id = uuidv4();
  const stu1Id = uuidv4(); const stu2Id = uuidv4();

  const insertUser = db.prepare(`INSERT INTO users (user_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`);
  const insertFaculty = db.prepare(`INSERT INTO faculty (faculty_id, user_id, employee_id, department, designation, cabin_number) VALUES (?, ?, ?, ?, ?, ?)`);
  const insertStudent = db.prepare(`INSERT INTO students (student_id, user_id, student_reg_no, department, year_of_study) VALUES (?, ?, ?, ?, ?)`);
  const insertSlot = db.prepare(`INSERT INTO office_slots (slot_id, faculty_id, slot_date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, 'AVAILABLE')`);

  insertUser.run(adminId, 'System Admin', 'admin@college.edu', hashedPassword, 'admin');
  insertUser.run(fac1UserId, 'Dr. Priya Sharma', 'priya.sharma@college.edu', hashedPassword, 'faculty');
  insertUser.run(fac2UserId, 'Prof. Rajesh Kumar', 'rajesh.kumar@college.edu', hashedPassword, 'faculty');
  insertUser.run(fac3UserId, 'Dr. Meena Iyer', 'meena.iyer@college.edu', hashedPassword, 'faculty');
  insertUser.run(stu1UserId, 'Bharath D', 'bharath@student.edu', hashedPassword, 'student');
  insertUser.run(stu2UserId, 'Shankar R', 'shankar@student.edu', hashedPassword, 'student');

  insertFaculty.run(fac1Id, fac1UserId, 'EMP001', 'Computer Science', 'Associate Professor', 'CS-201');
  insertFaculty.run(fac2Id, fac2UserId, 'EMP002', 'Mathematics', 'Professor', 'MATH-105');
  insertFaculty.run(fac3Id, fac3UserId, 'EMP003', 'Computer Science', 'Assistant Professor', 'CS-105');

  insertStudent.run(stu1Id, stu1UserId, '99240040200', 'Computer Science', 3);
  insertStudent.run(stu2Id, stu2UserId, '99240040169', 'Computer Science', 3);

  const today = new Date();
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const dateStr = d.toISOString().split('T')[0];

    [['09:00','09:30'],['09:30','10:00'],['14:00','14:30'],['15:00','15:30']].forEach(([s,e]) => insertSlot.run(uuidv4(), fac1Id, dateStr, s, e));
    [['10:00','10:30'],['11:00','11:30'],['15:00','15:30']].forEach(([s,e]) => insertSlot.run(uuidv4(), fac2Id, dateStr, s, e));
    [['13:00','13:30'],['16:00','16:30']].forEach(([s,e]) => insertSlot.run(uuidv4(), fac3Id, dateStr, s, e));
  }

  console.log('✅ Database seeded successfully');
  console.log('\n📋 Demo Credentials (password: Password@123):');
  console.log('  Admin:   admin@college.edu');
  console.log('  Faculty: priya.sharma@college.edu');
  console.log('  Student: bharath@student.edu');
  process.exit(0);
};

seed().catch(e => { console.error('❌ Seed error:', e.message); process.exit(1); });
