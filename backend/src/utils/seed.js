import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Case from '../models/Case.js';
import Comment from '../models/Comment.js';

dotenv.config();

/**
 * Database Seeding Script
 * Creates test users and sample cases
 */

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✓ Connected to MongoDB');

    // Check if data already exists
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('✓ Database already seeded');
      process.exit(0);
    }

    // Create test users
    console.log('Creating test users...');
    const manager = await User.create({
      name: 'John Manager',
      email: 'manager@example.com',
      password: 'Manager@123',
      role: 'manager',
      isActive: true,
    });
    console.log(`✓ Manager created: ${manager.email}`);

    const agent1 = await User.create({
      name: 'Jane Agent',
      email: 'agent@example.com',
      password: 'Agent@123',
      role: 'agent',
      isActive: true,
    });
    console.log(`✓ Agent created: ${agent1.email}`);

    const agent2 = await User.create({
      name: 'Bob Agent',
      email: 'bob@example.com',
      password: 'Agent@123',
      role: 'agent',
      isActive: true,
    });
    console.log(`✓ Agent created: ${agent2.email}`);

    // Create sample cases
    console.log('Creating sample cases...');
    const dueDate1 = new Date();
    dueDate1.setDate(dueDate1.getDate() + 7);

    const dueDate2 = new Date();
    dueDate2.setDate(dueDate2.getDate() + 14);

    const dueDate3 = new Date();
    dueDate3.setDate(dueDate3.getDate() - 2); // Overdue

    const case1 = await Case.create({
      clientName: 'Acme Corporation',
      subjectName: 'John Smith',
      caseType: 'Identity Verification',
      dueDate: dueDate1,
      status: 'Assigned',
      createdBy: manager._id,
      assignedTo: agent1._id,
    });
    console.log(`✓ Case 1 created: ${case1._id}`);

    const case2 = await Case.create({
      clientName: 'TechCorp Inc',
      subjectName: 'Sarah Johnson',
      caseType: 'Document Verification',
      dueDate: dueDate2,
      status: 'New',
      createdBy: manager._id,
    });
    console.log(`✓ Case 2 created: ${case2._id}`);

    const case3 = await Case.create({
      clientName: 'Global Finance Ltd',
      subjectName: 'Michael Brown',
      caseType: 'Compliance',
      dueDate: dueDate3,
      status: 'In Progress',
      createdBy: manager._id,
      assignedTo: agent2._id,
    });
    console.log(`✓ Case 3 created: ${case3._id}`);

    // Create sample comments
    console.log('Creating sample comments...');
    await Comment.create({
      caseId: case1._id,
      userId: agent1._id,
      message: 'Started verification process',
    });
    console.log('✓ Comment added to case 1');

    await Comment.create({
      caseId: case3._id,
      userId: agent2._id,
      message: 'Waiting for additional documentation from client',
    });
    console.log('✓ Comment added to case 3');

    console.log('\n✓ Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('  Manager: manager@example.com / Manager@123');
    console.log('  Agent 1: agent@example.com / Agent@123');
    console.log('  Agent 2: bob@example.com / Agent@123');

    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding failed:', error.message);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();
