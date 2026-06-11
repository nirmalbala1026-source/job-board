// Sample data for Employ Connect job board
const sampleUsers = [
  {
    name: "John Doe",
    email: "john.doe@example.com",
    password: "password123",
    role: "candidate"
  },
  {
    name: "Jane Smith",
    email: "jane.smith@example.com",
    password: "password123",
    role: "candidate"
  },
  {
    name: "Tech Corp",
    email: "hr@techcorp.com",
    password: "password123",
    role: "employer",
    company: "Tech Corp"
  },
  {
    name: "Business Solutions",
    email: "contact@bizsolutions.com",
    password: "password123",
    role: "employer",
    company: "Business Solutions"
  }
];

const sampleJobs = [
  {
    title: "Software Engineer",
    description: "We are looking for a skilled software engineer to join our team. You will be responsible for developing high-quality applications using modern technologies.",
    requirements: "Bachelor's degree in Computer Science or related field, 3+ years of experience in software development, proficiency in JavaScript, React, and Node.js",
    salary: {
      min: 80000,
      max: 120000
    },
    location: "San Francisco, CA",
    type: "Full-time",
    experienceLevel: "Mid",
    closingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  {
    title: "Frontend Developer",
    description: "Join our frontend team to create beautiful and responsive user interfaces. Work with the latest web technologies to build engaging user experiences.",
    requirements: "Experience with React, HTML, CSS, and JavaScript, understanding of responsive design principles, portfolio of previous work",
    salary: {
      min: 70000,
      max: 100000
    },
    location: "Remote",
    type: "Full-time",
    experienceLevel: "Mid",
    closingDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000) // 25 days from now
  },
  {
    title: "UX/UI Designer",
    description: "Design beautiful and intuitive user interfaces for our products. Collaborate with product managers and developers to create the best user experience.",
    requirements: "Portfolio demonstrating UX/UI design skills, proficiency in design tools like Figma or Sketch, understanding of user-centered design principles",
    salary: {
      min: 75000,
      max: 95000
    },
    location: "New York, NY",
    type: "Full-time",
    experienceLevel: "Mid",
    closingDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) // 20 days from now
  },
  {
    title: "Data Scientist",
    description: "Analyze large datasets to extract valuable insights and build predictive models. Work with cross-functional teams to drive data-driven decisions.",
    requirements: "Advanced degree in a quantitative field, experience with Python or R, knowledge of machine learning techniques, proficiency with SQL",
    salary: {
      min: 90000,
      max: 130000
    },
    location: "Austin, TX",
    type: "Full-time",
    experienceLevel: "Senior",
    closingDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000) // 35 days from now
  },
  {
    title: "Marketing Manager",
    description: "Lead marketing initiatives to promote our products and services. Develop marketing strategies and campaigns to reach our target audience.",
    requirements: "Bachelor's degree in Marketing or related field, 5+ years of marketing experience, experience with digital marketing channels, strong analytical skills",
    salary: {
      min: 65000,
      max: 85000
    },
    location: "Chicago, IL",
    type: "Full-time",
    experienceLevel: "Mid",
    closingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days from now
  },
  {
    title: "DevOps Engineer",
    description: "Manage and maintain our cloud infrastructure. Implement CI/CD pipelines and ensure system reliability and scalability.",
    requirements: "Experience with cloud platforms (AWS, Azure, or GCP), knowledge of containerization technologies (Docker, Kubernetes), proficiency in infrastructure as code tools",
    salary: {
      min: 95000,
      max: 140000
    },
    location: "Remote",
    type: "Full-time",
    experienceLevel: "Senior",
    closingDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000) // 40 days from now
  },
  {
    title: "Product Manager",
    description: "Lead product development from conception to launch. Work with engineering, design, and business teams to deliver value to our customers.",
    requirements: "Experience in product management, strong analytical and communication skills, understanding of agile development methodologies",
    salary: {
      min: 100000,
      max: 150000
    },
    location: "Seattle, WA",
    type: "Full-time",
    experienceLevel: "Senior",
    closingDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000) // 28 days from now
  },
  {
    title: "Customer Support Specialist",
    description: "Provide excellent customer support and resolve customer issues in a timely manner. Help improve customer satisfaction and retention.",
    requirements: "Strong communication skills, patience and empathy, experience with customer support tools, problem-solving abilities",
    salary: {
      min: 45000,
      max: 55000
    },
    location: "Remote",
    type: "Full-time",
    experienceLevel: "Entry",
    closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
  }
];

module.exports = { sampleUsers, sampleJobs };