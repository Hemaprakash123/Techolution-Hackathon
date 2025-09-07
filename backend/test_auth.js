// Test script to check authentication
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const config = require('./config');
const User = require('./models/User');

async function testAuth() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(config.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB connected successfully');

    // Check if any users exist
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);

    if (userCount === 0) {
      console.log('👤 Creating test user...');
      const testUser = new User({
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'manager'
      });
      
      await testUser.save();
      console.log('✅ Test user created successfully');
      console.log('📧 Email: test@example.com');
      console.log('👤 Username: testuser');
      console.log('🔑 Password: password123');
    } else {
      console.log('👥 Existing users:');
      const users = await User.find({}, 'name username email role');
      users.forEach(user => {
        console.log(`  - ${user.name} (${user.username}) - ${user.email}`);
      });
    }

    // Test login
    console.log('\n🧪 Testing login...');
    const testIdentifier = 'test@example.com';
    const testPassword = 'password123';
    
    const user = await User.findOne({ 
      $or: [{ email: testIdentifier }, { username: testIdentifier }] 
    });
    
    if (!user) {
      console.log('❌ Test user not found');
      return;
    }
    
    const passwordMatch = await bcrypt.compare(testPassword, user.passwordHash);
    if (passwordMatch) {
      console.log('✅ Login test successful');
    } else {
      console.log('❌ Login test failed - password mismatch');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testAuth();

