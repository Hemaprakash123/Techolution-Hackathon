const mongoose = require('mongoose');
require('dotenv').config();

// Employee model (same as in your backend)
const EmployeeSchema = new mongoose.Schema({
  employee_name: { type: String, required: true },
  email: { type: String },
  employee_role: { type: String },
  skill_set: { type: [String], default: [] },
  skill_set_raw: { type: [String], default: [] },
  previous_projects: { type: [String], default: [] },
  availabilityStart: { type: Date },
  availabilityEnd: { type: Date },
  availabilityRaw: { type: String },
  capacityHours: { type: Number, default: 40 },
  committedHours: { type: Number, default: 0 },
  salary: { type: Number, default: 0 },
  tags: { type: [String], default: [] },
}, { timestamps: true });

const Employee = mongoose.model('Employee', EmployeeSchema);

// Mock data generator
const skills = [
  'JavaScript', 'Python', 'Java', 'C#', 'React', 'Vue.js', 'Angular', 'Node.js',
  'Express', 'Django', 'Flask', 'Spring Boot', 'MongoDB', 'PostgreSQL', 'MySQL',
  'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Git', 'CI/CD',
  'Machine Learning', 'Data Science', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
  'HTML', 'CSS', 'SASS', 'TypeScript', 'GraphQL', 'REST API', 'Microservices',
  'DevOps', 'Linux', 'Bash', 'PowerShell', 'Agile', 'Scrum', 'JIRA', 'Confluence'
];

const roles = ['Full Time', 'Part Time', 'Intern', 'Contractor', 'Senior', 'Junior', 'Lead'];

const projectTypes = [
  'E-commerce Platform', 'Mobile App', 'Web Dashboard', 'API Development',
  'Data Analytics', 'Machine Learning Model', 'Cloud Migration', 'DevOps Pipeline',
  'UI/UX Design', 'Database Optimization', 'Security Audit', 'Performance Testing',
  'Microservices Architecture', 'Real-time Chat', 'Payment Gateway', 'Content Management'
];

const firstNames = [
  'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Jessica',
  'William', 'Ashley', 'James', 'Amanda', 'Christopher', 'Jennifer', 'Daniel',
  'Lisa', 'Matthew', 'Nancy', 'Anthony', 'Karen', 'Mark', 'Helen', 'Donald',
  'Sandra', 'Steven', 'Donna', 'Paul', 'Carol', 'Andrew', 'Ruth', 'Joshua',
  'Sharon', 'Kenneth', 'Michelle', 'Kevin', 'Laura', 'Brian', 'Sarah', 'George'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill'
];

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomElements(array, count) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateEmployee() {
  const firstName = getRandomElement(firstNames);
  const lastName = getRandomElement(lastNames);
  const employee_name = `${firstName} ${lastName}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`;
  
  const role = getRandomElement(roles);
  const skillCount = Math.floor(Math.random() * 8) + 3; // 3-10 skills
  const skill_set = getRandomElements(skills, skillCount);
  
  const projectCount = Math.floor(Math.random() * 4) + 1; // 1-4 projects
  const previous_projects = getRandomElements(projectTypes, projectCount);
  
  // Generate availability dates (next 6 months)
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30));
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 6);
  
  const capacityHours = role === 'Part Time' ? 20 : (role === 'Intern' ? 30 : 40);
  const committedHours = Math.floor(Math.random() * (capacityHours * 0.6)); // 0-60% committed
  
  // Salary based on role
  let salary = 0;
  if (role === 'Lead') salary = 120000 + Math.floor(Math.random() * 50000);
  else if (role === 'Senior') salary = 90000 + Math.floor(Math.random() * 40000);
  else if (role === 'Full Time') salary = 60000 + Math.floor(Math.random() * 30000);
  else if (role === 'Part Time') salary = 30000 + Math.floor(Math.random() * 20000);
  else if (role === 'Intern') salary = 20000 + Math.floor(Math.random() * 10000);
  else salary = 50000 + Math.floor(Math.random() * 25000);
  
  const tags = [];
  if (skill_set.includes('React') || skill_set.includes('Vue.js') || skill_set.includes('Angular')) {
    tags.push('frontend');
  }
  if (skill_set.includes('Node.js') || skill_set.includes('Python') || skill_set.includes('Java')) {
    tags.push('backend');
  }
  if (skill_set.includes('Machine Learning') || skill_set.includes('Data Science')) {
    tags.push('ai-ml');
  }
  if (Math.random() > 0.7) tags.push('remote');
  if (role === 'Lead' || role === 'Senior') tags.push('senior');
  
  return {
    employee_name,
    email,
    employee_role: role,
    skill_set,
    previous_projects,
    availabilityStart: startDate,
    availabilityEnd: endDate,
    availabilityRaw: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
    capacityHours,
    committedHours,
    salary,
    tags
  };
}

async function generateMockData() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb+srv://hemaprakash:hemaprakash123$@cluster0.dp4do.mongodb.net/Hackathon-techolution?retryWrites=true&w=majority&appName=Cluster0'
        , {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Clear existing employees
    await Employee.deleteMany({});
    console.log('Cleared existing employees');

    // Generate and insert mock data
    const employees = [];
    const count = 50; // Generate 50 employees
    
    for (let i = 0; i < count; i++) {
      employees.push(generateEmployee());
    }

    await Employee.insertMany(employees);
    console.log(`Generated ${count} mock employees`);

    // Print some statistics
    const stats = await Employee.aggregate([
      {
        $group: {
          _id: '$employee_role',
          count: { $sum: 1 }
        }
      }
    ]);
    
    console.log('\nEmployee distribution by role:');
    stats.forEach(stat => {
      console.log(`${stat._id}: ${stat.count}`);
    });

    console.log('\nMock data generation completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error generating mock data:', error);
    process.exit(1);
  }
}

// Run the generator
generateMockData();
