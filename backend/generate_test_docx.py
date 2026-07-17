import os
import subprocess
import sys

# Ensure python-docx is installed to generate test Word documents
try:
    import docx
except ImportError:
    print("Installing python-docx to generate test Word resumes...")
    subprocess.run([sys.executable, "-m", "pip", "install", "python-docx"], check=True)
    import docx

from docx import Document

# Create test resumes directory
target_dir = os.path.join(os.path.dirname(__file__), "test_resumes")
os.makedirs(target_dir, exist_ok=True)

def create_resume_docx(filename, name, contact, profile, experience, education, skills, projects):
    doc = Document()
    
    # Candidate Name
    doc.add_heading(name, level=0)
    
    # Contact Info
    doc.add_paragraph(contact)
    
    # Profile
    doc.add_heading("Professional Profile", level=1)
    doc.add_paragraph(profile)
    
    # Skills
    doc.add_heading("Core Competencies & Skills", level=1)
    doc.add_paragraph(", ".join(skills))
    
    # Experience
    doc.add_heading("Work Experience", level=1)
    for exp in experience:
        doc.add_heading(f"{exp['role']} - {exp['company']} ({exp['dates']})", level=2)
        doc.add_paragraph(exp['desc'])
        
    # Education
    doc.add_heading("Education", level=1)
    for edu in education:
        doc.add_heading(f"{edu['degree']} | {edu['school']} ({edu['year']})", level=2)
        
    # Projects
    doc.add_heading("Academic & Personal Projects", level=1)
    for proj in projects:
        doc.add_heading(proj['title'], level=2)
        doc.add_paragraph(proj['desc'])
        
    filepath = os.path.join(target_dir, filename)
    doc.save(filepath)
    print(f"Generated test DOCX resume: {filepath}")

# Resume 1: Perfect Match (Full Stack Engineer - React, Node, Docker, Mongo)
create_resume_docx(
    "Alex_Rivera_Full_Stack.docx",
    "Alex Rivera",
    "Email: alex.rivera@email.com | Phone: +1 415 555 0192 | Location: San Francisco, CA | GitHub: github.com/alexrivera",
    "Highly motivated and detail-oriented Full Stack Developer with over 3 years of hands-on experience designing, developing, and deploying robust web applications. Passionate about building scalable services and engaging user interfaces.",
    [
        {
            "role": "Full Stack Software Engineer",
            "company": "CloudTech Solutions Inc",
            "dates": "2024 - Present",
            "desc": "Lead developer for core web dashboards. Built modern client interfaces using React.js, TypeScript, and Redux. Engineered RESTful backend web APIs using Node.js, Express.js, and MongoDB. Containerized microservices using Docker to ensure seamless local developer onboarding and production deployments."
        },
        {
            "role": "Junior Frontend Developer",
            "company": "WebSpire Digital",
            "dates": "2023 - 2024",
            "desc": "Collaborated on interface designs using HTML5, CSS3, Tailwind, and React. Optimized website rendering speeds and resolved cross-browser compatibility anomalies."
        }
    ],
    [
        {
            "degree": "Bachelor of Science in Computer Science",
            "school": "California State University",
            "year": "2023"
        }
    ],
    ["JavaScript", "TypeScript", "React", "React.js", "Node.js", "Express.js", "Docker", "MongoDB", "SQL", "Git", "GitHub", "REST API", "TailwindCSS"],
    [
        {
            "title": "E-Commerce Microservices platform",
            "desc": "Designed a modern distributed e-commerce architecture utilizing React.js frontends, Node.js API gateways, Docker containers, and MongoDB storage."
        }
    ]
)

# Resume 2: Partial Match (Frontend Developer - React, CSS, JS, lacks Node / Docker)
create_resume_docx(
    "Jane_Doe_Frontend.docx",
    "Jane Doe",
    "Email: jane.doe@email.com | Phone: +1 206 555 0143 | Location: Seattle, WA | LinkedIn: linkedin.com/in/janedoe",
    "Creative Frontend Developer with 1 year of experience building beautiful user interfaces. Dedicated to creating responsive design layouts and smooth interactive animations.",
    [
        {
            "role": "Associate Frontend Developer",
            "company": "PixelPerfect Studios",
            "dates": "2025 - Present",
            "desc": "Built and styled landing pages and web apps using React.js, HTML5, CSS3, and Sass. Integrated third-party APIs using Axios and maintained state management using Redux Toolkit."
        }
    ],
    [
        {
            "degree": "Bachelor of Science in Web Design & Development",
            "school": "University of Washington",
            "year": "2024"
        }
    ],
    ["JavaScript", "HTML5", "CSS3", "Sass", "React", "React.js", "Vite", "Redux", "Bootstrap", "Git", "GitHub", "Axios"],
    [
        {
            "title": "Interactive Travel Map",
            "desc": "Developed a visual Map web application using React.js, Tailwind CSS, Leaflet JS, and HTML5 geolocations."
        }
    ]
)

# Resume 3: Poor Match (Java backend developer - Java, SQL, AWS, lacks React / Node)
create_resume_docx(
    "John_Smith_Java_Backend.docx",
    "John Smith",
    "Email: john.smith@email.com | Phone: +1 617 555 0188 | Location: Boston, MA",
    "Senior Backend Engineer with 5 years of experience specializing in high-throughput enterprise systems, distributed web service architectures, and AWS cloud management.",
    [
        {
            "role": "Senior Backend Developer",
            "company": "Enterprise Systems Corp",
            "dates": "2021 - Present",
            "desc": "Architected Java Spring Boot backend servers. Implemented high-throughput messaging workflows using RabbitMQ and Apache Kafka. Optimized PostgreSQL and MySQL database query speeds and managed cluster configurations in AWS."
        }
    ],
    [
        {
            "degree": "Master of Science in Software Engineering",
            "school": "Boston University",
            "year": "2021"
        }
    ],
    ["Java", "Spring Boot", "Hibernate", "PostgreSQL", "MySQL", "AWS", "RabbitMQ", "Kafka", "REST API", "Git", "SQL"],
    [
        {
            "title": "Distributed Financial Ledger API",
            "desc": "Engineered a secure transaction ledger API using Java, Spring Boot, PostgreSQL, and deployed on AWS ECS."
        }
    ]
)

# Resume 4: Non-tech profile (Agile Project Manager)
create_resume_docx(
    "Emily_Watson_Project_Manager.docx",
    "Emily Watson",
    "Email: emily.watson@email.com | Phone: +1 212 555 0109 | Location: New York, NY",
    "Certified Scrum Master and Agile Project Manager with 4 years of experience guiding cross-functional teams to build high-quality software on time and within budget.",
    [
        {
            "role": "Agile Project Manager / Scrum Master",
            "company": "Digital Services Partners",
            "dates": "2022 - Present",
            "desc": "Facilitated daily standups, sprint planning sessions, and retrospectives for 3 product engineering teams. Coordinated project scopes, tracked release timelines in Jira, and identified delivery bottlenecks."
        }
    ],
    [
        {
            "degree": "Master of Business Administration (MBA)",
            "school": "New York University",
            "year": "2022"
        }
    ],
    ["Agile Methodologies", "Scrum", "Jira", "Confluence", "Project Management", "Budgeting", "Product Backlog", "Roadmaps", "Communication"],
    [
        {
            "title": "Corporate Jira Workspace Migration",
            "desc": "Organized and executed the clean migration of 40 active project workspaces in Jira across 3 business sectors."
        }
    ]
)

print("All test DOCX resumes generated successfully!")
