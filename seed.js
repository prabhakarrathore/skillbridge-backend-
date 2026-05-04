const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const dotenv = require('dotenv');
const dns = require('dns');

dns.setServers(['8.8.8.8', '8.8.4.4']); // Bypass ISP DNS blocks

dotenv.config();


const MONGO_URI = process.env.MONGO_URI;

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing
    await User.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    const teachers = [
      {
        name: 'Sarah Drasner',
        email: 'sarah@example.com',
        password,
        role: 'teacher',
        skills: ['Vue.js', 'Animations', 'Frontend'],
        price: 500,
        bio: 'Award-winning speaker and Vue core team member. I can help you master web animations and advanced frontend concepts.',
        rating: 4.9
      },
      {
        name: 'John Smith',
        email: 'john@example.com',
        password,
        role: 'teacher',
        skills: ['Node.js', 'MongoDB', 'Backend'],
        price: 300,
        bio: 'Senior Backend Engineer with 10 years of experience. Let\'s build scalable APIs together.',
        rating: 4.7
      },
      {
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password,
        role: 'teacher',
        skills: ['React', 'TypeScript', 'Tailwind'],
        price: 400,
        bio: 'Freelance UI/UX developer. I teach how to build beautiful, responsive web applications from scratch.',
        rating: 4.8
      }
    ];

    await User.insertMany(teachers);
    console.log('Database seeded with mock teachers!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
