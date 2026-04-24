const { Skill, User, UserSkill, Session, Review, sequelize } = require('../models');
const bcrypt = require('bcryptjs');

const seedSkills = [
  // Programming
  { name: 'JavaScript', category: 'Programming', description: 'Modern JavaScript ES6+ and Web Development.', icon: '💻' },
  { name: 'Python', category: 'Programming', description: 'Python for Data Science, Automation and Backend.', icon: '🐍' },
  { name: 'React', category: 'Programming', description: 'Build modern user interfaces with React.js.', icon: '⚛️' },
  { name: 'Node.js', category: 'Programming', description: 'Server-side JavaScript development with Express.', icon: '🟢' },
  { name: 'SQL & Databases', category: 'Programming', description: 'Relational database design and SQL queries.', icon: '🗄️' },
  { name: 'HTML & CSS', category: 'Programming', description: 'The foundation of web design and layout.', icon: '🎨' },
  { name: 'Java', category: 'Programming', description: 'Object-oriented programming with Java.', icon: '☕' },
  { name: 'C++', category: 'Programming', description: 'High-performance systems programming.', icon: '⚡' },
  
  // Design
  { name: 'UI/UX Design', category: 'Design', description: 'User interface and experience design principles.', icon: '🖌️' },
  { name: 'Figma', category: 'Design', description: 'Prototyping and design with Figma.', icon: '🎯' },
  { name: 'Graphic Design', category: 'Design', description: 'Visual communication and branding.', icon: '🖼️' },
  
  // Languages
  { name: 'English', category: 'Languages', description: 'Improve your English fluency and grammar.', icon: '🇬🇧' },
  { name: 'Spanish', category: 'Languages', description: 'Learn Spanish from basics to advanced conversation.', icon: '🇪🇸' },
  { name: 'Japanese', category: 'Languages', description: 'Introduction to Japanese language and culture.', icon: '🇯🇵' },
  { name: 'French', category: 'Languages', description: 'French language skills for travel and business.', icon: '🇫🇷' },
  
  // Music
  { name: 'Guitar', category: 'Music', description: 'Acoustic and electric guitar lessons.', icon: '🎸' },
  { name: 'Piano', category: 'Music', description: 'Classical and modern piano techniques.', icon: '🎹' },
  { name: 'Music Production', category: 'Music', description: 'Electronic music production and mixing.', icon: '🎵' },
  
  // Business
  { name: 'Marketing', category: 'Business', description: 'Digital marketing and brand growth strategies.', icon: '📈' },
  { name: 'Public Speaking', category: 'Business', description: 'Master the art of presentation and communication.', icon: '🎤' },
  { name: 'Excel & Sheets', category: 'Business', description: 'Advanced spreadsheet analysis and automation.', icon: '📊' },
  
  // Academic
  { name: 'Mathematics', category: 'Academic', description: 'From algebra to calculus and beyond.', icon: '🔢' },
  { name: 'Physics', category: 'Academic', description: 'Understanding the laws of the universe.', icon: '🔬' },
  { name: 'Creative Writing', category: 'Academic', description: 'Storytelling, poetry and prose development.', icon: '✍️' },
];

const seedUsers = [
  { name: 'Alex Rivera', email: 'alex@example.com', bio: 'Senior Software Engineer specializing in Full-stack JavaScript.' },
  { name: 'Sarah Chen', email: 'sarah@example.com', bio: 'Award-winning UI/UX Designer and Figma expert.' },
  { name: 'Marcus Smith', email: 'marcus@example.com', bio: 'Professional Musician with 15 years of experience in Guitar and Production.' },
  { name: 'Elena Petrova', email: 'elena@example.com', bio: 'Polyglot and Language teacher specialized in English and French.' },
  { name: 'Jason Kim', email: 'jason@example.com', bio: 'Data Scientist and Python enthusiast. I love complex algorithms.' },
  { name: 'Sophia Miller', email: 'sophia@example.com', bio: 'Business strategist and Digital Marketing consultant.' },
  { name: 'David Wilson', email: 'david@example.com', bio: 'Mathematics professor with a gift for making complex topics simple.' },
  { name: 'Emma Brown', email: 'emma@example.com', bio: 'Creative writer and published author of three novels.' },
  { name: 'Liam Garcia', email: 'liam@example.com', bio: 'Physics researcher with a passion for teaching fundamentals.' },
  { name: 'Olivia Taylor', email: 'olivia@example.com', bio: 'Graphic designer focused on branding and visual identity.' },
];

const skillAssignments = [
  { skill: 'JavaScript', teacher: 'alex@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'Node.js', teacher: 'alex@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'React', teacher: 'alex@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'UI/UX Design', teacher: 'sarah@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'Figma', teacher: 'sarah@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'Guitar', teacher: 'marcus@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Music Production', teacher: 'marcus@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Piano', teacher: 'marcus@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'English', teacher: 'elena@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'French', teacher: 'elena@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'Spanish', teacher: 'elena@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'Japanese', teacher: 'elena@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'Python', teacher: 'jason@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'SQL & Databases', teacher: 'jason@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'Marketing', teacher: 'sophia@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Public Speaking', teacher: 'sophia@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Excel & Sheets', teacher: 'sophia@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Mathematics', teacher: 'david@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'Creative Writing', teacher: 'emma@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'Physics', teacher: 'liam@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'Graphic Design', teacher: 'olivia@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
  { skill: 'HTML & CSS', teacher: 'alex@example.com', video: 'https://media.w3.org/2010/05/sintel/trailer.mp4' },
  { skill: 'Java', teacher: 'jason@example.com', video: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
  { skill: 'C++', teacher: 'jason@example.com', video: 'https://vjs.zencdn.net/v/oceans.mp4' },
];

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('🔄 Database synced (force: true).');

    // 1. Seed Skills
    const skills = await Skill.bulkCreate(seedSkills);
    console.log(`✅ Seeded ${skills.length} skills.`);

    // 2. Seed Users
    const passwordHash = await bcrypt.hash('password123', 10);
    const users = await User.bulkCreate(seedUsers.map(u => ({ ...u, password_hash: passwordHash, credits_balance: 100 })));
    console.log(`✅ Seeded ${users.length} users.`);

    // 3. Seed UserSkills (Associations)
    for (const assignment of skillAssignments) {
      const user = users.find(u => u.email === assignment.teacher);
      const skill = skills.find(s => s.name === assignment.skill);
      
      if (user && skill) {
        await UserSkill.create({
          user_id: user.id,
          skill_id: skill.id,
          type: 'teach',
          proficiency_level: 'expert',
          demo_video_url: assignment.video
        });
      }
    }

    // 4. Seed fake sessions and reviews for EVERY teacher
    const learners = [
      users.find(u => u.email === 'emma@example.com'),
      users.find(u => u.email === 'liam@example.com'),
      users.find(u => u.email === 'olivia@example.com'),
      users.find(u => u.email === 'alex@example.com')
    ];

    const teacherEmails = [
      'alex@example.com', 'sarah@example.com', 'marcus@example.com', 'elena@example.com',
      'jason@example.com', 'sophia@example.com', 'david@example.com', 'emma@example.com',
      'liam@example.com', 'olivia@example.com'
    ];

    const sessionsData = [];
    const reviewsData = [];

    teacherEmails.forEach((email, idx) => {
      const teacher = users.find(u => u.email === email);
      const learner = learners[idx % learners.length];
      const skill = skills[idx % skills.length]; 

      if (teacher && learner && teacher.id !== learner.id) {
        sessionsData.push({
          teacher_id: teacher.id,
          learner_id: learner.id,
          skill_id: skill.id,
          status: 'completed',
          scheduled_at: new Date()
        });
      }
    });

    const sessions = await Session.bulkCreate(sessionsData);

    sessions.forEach((session, idx) => {
      reviewsData.push({
        session_id: session.id,
        reviewer_id: session.learner_id,
        reviewee_id: session.teacher_id,
        rating: 3 + (idx % 3), // Diverse ratings: 3, 4, 5
        comment: 'Great session, very informative!'
      });
    });

    await Review.bulkCreate(reviewsData);

    console.log(`✅ Seeded ${sessions.length} sessions and ${reviewsData.length} reviews.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
