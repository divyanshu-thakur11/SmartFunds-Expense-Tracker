const mongoose = require('mongoose');
const bcrypt    = require('bcryptjs');
const dotenv    = require('dotenv');
dotenv.config({ path: './server/.env' });

const User         = require('./server/models/User');
const Expense      = require('./server/models/Expense');
const Notification = require('./server/models/Notification');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await Promise.all([User.deleteMany({}), Expense.deleteMany({}), Notification.deleteMany({})]);
    console.log('🗑  Cleared existing data');

    const salt = await bcrypt.genSalt(10);
    const users = await User.insertMany([
      { name: 'Alex Rivera',  email: 'alex@demo.com',   password: await bcrypt.hash('Admin@123', salt), role: 'admin' },
      { name: 'Priya Sharma', email: 'priya@demo.com',  password: await bcrypt.hash('Admin@123', salt), role: 'admin' },
      { name: 'Jordan Kim',   email: 'jordan@demo.com', password: await bcrypt.hash('User@123',  salt), role: 'user'  },
      { name: 'Sam Patel',    email: 'sam@demo.com',    password: await bcrypt.hash('User@123',  salt), role: 'user'  },
      { name: 'Morgan Lee',   email: 'morgan@demo.com', password: await bcrypt.hash('User@123',  salt), role: 'user'  },
    ]);
    const [alex, priya, jordan, sam, morgan] = users;
    console.log('👤 Seeded ' + users.length + ' users');

    const expenses = await Expense.insertMany([
      { title: 'Q1 Marketing Budget', amount: 12000, description: 'Digital campaigns, social ads, and content creation for Q1.', dueDate: '2026-04-15', progress: 65,  status: 'In Progress', assignedTo: jordan._id, createdBy: alex._id,  category: 'Marketing'  },
      { title: 'Office Supplies',     amount: 800,   description: 'Monthly stationery and equipment refresh.',                  dueDate: '2026-03-30', progress: 100, status: 'Completed',   assignedTo: sam._id,    createdBy: alex._id,  category: 'Operations' },
      { title: 'Team Outing Fund',    amount: 3500,  description: 'Annual team bonding and retreat expenses.',                  dueDate: '2026-05-10', progress: 20,  status: 'In Progress', assignedTo: morgan._id, createdBy: priya._id, category: 'HR'         },
      { title: 'Software Licenses',   amount: 5200,  description: 'Annual subscriptions for design and dev tools.',             dueDate: '2026-04-01', progress: 0,   status: 'Pending',     assignedTo: jordan._id, createdBy: alex._id,  category: 'IT'         },
      { title: 'Server Costs',         amount: 1800,  description: 'Cloud hosting and infrastructure for Q2.',                  dueDate: '2026-03-25', progress: 80,  status: 'In Progress', assignedTo: sam._id,    createdBy: priya._id, category: 'IT'         },
      { title: 'HR Training Program',  amount: 4500,  description: 'Skill development workshops for the team.',                 dueDate: '2026-06-01', progress: 0,   status: 'Assigned',    assignedTo: morgan._id, createdBy: alex._id,  category: 'HR'         },
    ]);
    console.log('💸 Seeded ' + expenses.length + ' expenses');

    await Notification.insertMany([
      { recipient: jordan._id, message: 'New expense assigned: "Q1 Marketing Budget" — ₹12,000',         type: 'assignment', relatedExpense: expenses[0]._id, read: false },
      { recipient: jordan._id, message: 'Reminder: "Software Licenses" is due in 9 days',                 type: 'reminder',   relatedExpense: expenses[3]._id, read: false },
      { recipient: sam._id,    message: 'New expense assigned: "Server Costs" — ₹1,800',                  type: 'assignment', relatedExpense: expenses[4]._id, read: true  },
      { recipient: morgan._id, message: 'New expense assigned: "Team Outing Fund" — ₹3,500',              type: 'assignment', relatedExpense: expenses[2]._id, read: true  },
      { recipient: alex._id,   message: '"Office Supplies" has been marked Completed by Sam Patel',        type: 'completion', relatedExpense: expenses[1]._id, read: false },
      { recipient: morgan._id, message: 'New expense assigned: "HR Training Program" — ₹4,500',           type: 'assignment', relatedExpense: expenses[5]._id, read: false },
    ]);
    console.log('🔔 Seeded notifications');

    console.log('\n✅ Database seeded!\n');
    console.log('Demo Accounts:');
    console.log('  👑 alex@demo.com   / Admin@123  (Group Leader)');
    console.log('  👑 priya@demo.com  / Admin@123  (Group Leader)');
    console.log('  👤 jordan@demo.com / User@123   (Member)');
    console.log('  👤 sam@demo.com    / User@123   (Member)');
    console.log('  👤 morgan@demo.com / User@123   (Member)\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
