import os
import re
import json
import logging
from typing import List, Dict, Any, Optional
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# Try importing ML libraries. If installation is still in progress, we fallback gracefully.
# This prevents backend startup failures during initialization.
SENTENCE_TRANSFORMERS_AVAILABLE = False
SPACY_AVAILABLE = False

try:
    from sentence_transformers import SentenceTransformer
    # Load model
    model = SentenceTransformer('all-MiniLM-L6-v2')
    SENTENCE_TRANSFORMERS_AVAILABLE = True
    logger.info("SentenceTransformer loaded successfully.")
except Exception as e:
    logger.warning(f"SentenceTransformer not available yet: {str(e)}. Using fallback mock embeddings for now.")

try:
    import spacy
    try:
        nlp = spacy.load("en_core_web_sm")
    except OSError:
        import subprocess
        logger.info("Downloading spaCy en_core_web_sm model...")
        subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"], check=True)
        nlp = spacy.load("en_core_web_sm")
    SPACY_AVAILABLE = True
    logger.info("spaCy en_core_web_sm loaded successfully.")
except Exception as e:
    logger.warning(f"spaCy not available yet: {str(e)}. Using fallback regex parser.")

app = FastAPI(title="AI Resume Matcher service")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Common Skills list for NLP extraction
SKILLS_DICTIONARY = [
    # Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "golang", "rust", "ruby", "php", "swift", "kotlin", "scala", "r", "sql", "html", "css", "sass", "less",
    # Frontend
    "react", "react.js", "reactjs", "angular", "angularjs", "vue", "vue.js", "vuejs", "next.js", "nextjs", "nuxt.js", "svelte", "jquery", "bootstrap", "tailwind", "tailwindcss", "redux", "graphql", "apollo",
    # Backend & Frameworks
    "node.js", "nodejs", "express", "express.js", "django", "flask", "fastapi", "spring", "spring boot", "asp.net", "laravel", "rails", "ruby on rails", "nest.js", "nestjs", "gin",
    # Cloud & DevOps
    "aws", "amazon web services", "azure", "gcp", "google cloud", "google cloud platform", "docker", "kubernetes", "k8s", "jenkins", "terraform", "ansible", "kubernetes", "ci/cd", "github actions", "gitlab ci", "nginx", "apache", "linux", "unix",
    # Databases
    "postgresql", "postgres", "mongodb", "mysql", "redis", "firebase", "sqlite", "dynamodb", "cassandra", "elasticsearch", "oracle", "mariadb", "neo4j",
    # AI/ML & Data Science
    "machine learning", "ml", "artificial intelligence", "ai", "deep learning", "nlp", "natural language processing", "computer vision", "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy", "opencv", "llm", "langchain", "prompt engineering",
    # Tools & Methods
    "git", "github", "gitlab", "jira", "confluence", "scrum", "agile", "trello", "figma", "web3", "blockchain", "rest api", "restful api", "microservices", "system design", "graphql", "grpc", "jest", "cypress", "mocha", "selenium"
]

# Pydantic models for input validation
class ParseRequest(BaseModel):
    text: str

class EmbedRequest(BaseModel):
    text: str

class MatchFactorRequest(BaseModel):
    resume_text: str
    resume_skills: List[str]
    resume_experience: List[Dict[str, Any]]
    resume_education: List[Dict[str, Any]]
    resume_projects: List[Dict[str, Any]]
    
    jd_text: str
    jd_skills: List[str]
    jd_experience_years: float
    jd_education: str
    jd_keywords: List[str]

# Utility function for Cosine Similarity
def cosine_similarity(v1, v2):
    dot_product = np.dot(v1, v2)
    norm_v1 = np.linalg.norm(v1)
    norm_v2 = np.linalg.norm(v2)
    return float(dot_product / (norm_v1 * norm_v2)) if norm_v1 > 0 and norm_v2 > 0 else 0.0

# Mock Embeddings for fallback if sentence_transformers isn't loaded yet
def get_fallback_embedding(text: str) -> List[float]:
    # Consistent mock embedding based on character distribution
    np.random.seed(sum(ord(c) for c in text[:100]) % 1000)
    vec = np.random.randn(384)
    norm = np.linalg.norm(vec)
    return (vec / norm).tolist() if norm > 0 else [0.0] * 384

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "sentence_transformers_loaded": SENTENCE_TRANSFORMERS_AVAILABLE,
        "spacy_loaded": SPACY_AVAILABLE
    }

@app.post("/api/ai/parse")
async def parse_resume(request: ParseRequest):
    text = request.text
    if not text.strip():
        raise HTTPException(status_code=400, detail="Resume text is empty")
    
    # Extract Email
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else ""
    
    # Extract Phone
    # Match patterns like: +1 234 567 8901, (123) 456-7890, 123-456-7890, 1234567890
    phone_match = re.search(r'(?:(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\+?\d{8,15})', text)
    phone = phone_match.group(0) if phone_match else ""
    
    # Extract Github / LinkedIn / Portfolio
    github_match = re.search(r'(https?://)?(www\.)?github\.com/[\w\.-]+', text, re.IGNORECASE)
    github = github_match.group(0) if github_match else ""
    
    linkedin_match = re.search(r'(https?://)?(www\.)?linkedin\.com/in/[\w\.-]+', text, re.IGNORECASE)
    linkedin = linkedin_match.group(0) if linkedin_match else ""
    
    # Simple portfolio check
    portfolio_match = re.search(r'(https?://)?(www\.)?[\w\.-]+\.(com|io|me|net|dev|org)(?!/github|/linkedin)(/[\w\.-]*)*', text, re.IGNORECASE)
    portfolio = portfolio_match.group(0) if portfolio_match else ""
    
    # Extract Name using spaCy or Fallback
    name = ""
    location = ""
    
    if SPACY_AVAILABLE:
        doc = nlp(text[:2000]) # Scan first 2000 chars for candidate details
        # Name heuristics
        person_entities = [ent.text for ent in doc.ents if ent.label_ == "PERSON"]
        if person_entities:
            # Pick first person name that is not email part and doesn't look like generic text
            for pe in person_entities:
                cleaned_pe = pe.strip().replace("\n", " ")
                if len(cleaned_pe.split()) >= 2 and cleaned_pe.lower() not in text.lower().split("\n")[0].lower():
                    name = cleaned_pe
                    break
            if not name:
                name = person_entities[0].strip().replace("\n", " ")
                
        # Location heuristics (GPE)
        gpe_entities = [ent.text for ent in doc.ents if ent.label_ == "GPE"]
        if gpe_entities:
            location = gpe_entities[0].strip().replace("\n", " ")
    
    # Fallback name if spaCy failed
    if not name:
        # First non-empty line of resume is often the name
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        if lines:
            # Clean first line
            candidate = lines[0]
            if len(candidate) < 50 and not any(char.isdigit() for char in candidate) and "@" not in candidate:
                name = candidate
            else:
                name = "Candidate Name"
    else:
        name = name.strip()

    # Extract Location fallback
    if not location:
        # Check standard US / Major cities patterns or country references
        # E.g., "San Francisco, CA" or "Bangalore, India" or "London, UK"
        loc_match = re.search(r'([A-Z][a-zA-Z\s]+),\s?([A-Z]{2}|[A-Z][a-zA-Z\s]+)', text)
        if loc_match:
            location = loc_match.group(0)
        else:
            location = "Remote / Not Specified"
            
    # Extract Skills
    skills = []
    text_lower = text.lower()
    for skill in SKILLS_DICTIONARY:
        # Match as whole word to avoid false positives (e.g. matching "go" inside "good")
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            skills.append(skill)
    # Deduplicate and sort
    skills = sorted(list(set(skills)))
    
    # Extract Education
    education = []
    edu_keywords = ["bachelor", "master", "phd", "btech", "mtech", "b.tech", "m.tech", "b.s", "m.s", "b.a", "m.a", "bsc", "msc", "degree", "university", "college", "school"]
    edu_regex = r'(?i)(' + '|'.join(re.escape(k) for k in edu_keywords) + r')'
    
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if re.search(edu_regex, line):
            # Extract surrounding lines for context
            start = max(0, i - 1)
            end = min(len(lines), i + 2)
            context = " ".join([l.strip() for l in lines[start:end] if l.strip()])
            
            # Simple extractor
            degree = "Degree"
            for k in ["bachelor", "btech", "b.tech", "b.s", "bsc", "b.a"]:
                if k in context.lower(): degree = "Bachelor's"
            for k in ["master", "mtech", "m.tech", "m.s", "msc", "m.a"]:
                if k in context.lower(): degree = "Master's"
            for k in ["phd", "ph.d", "doctorate"]:
                if k in context.lower(): degree = "PhD"
                
            school = "Institution"
            school_match = re.search(r'(?i)(university|college|institute|school|academy)\s+of\s+[A-Za-z\s]+|([A-Za-z\s]+)\s+(university|college|institute|school|academy)', context)
            if school_match:
                school = school_match.group(0).strip()
                
            year_match = re.search(r'\b(19|20)\d{2}\b', context)
            year = int(year_match.group(0)) if year_match else None
            
            education.append({
                "degree": degree,
                "school": school,
                "year": year,
                "rawContext": context[:200]
            })
            
    # De-duplicate education entries by school name
    seen_schools = set()
    unique_education = []
    for edu in education:
        key = edu["school"].lower()
        if key not in seen_schools:
            seen_schools.add(key)
            unique_education.append(edu)
            
    # Extract Experience
    experience = []
    role_keywords = ["engineer", "developer", "manager", "analyst", "consultant", "architect", "lead", "designer", "intern", "specialist"]
    role_regex = r'(?i)(' + '|'.join(re.escape(k) for k in role_keywords) + r')'
    
    for i, line in enumerate(lines):
        if re.search(role_regex, line) and any(kw in line.lower() for kw in ["at", "experience", "work", "job", "employment", "internship", "inc", "ltd", "corp", "software"]):
            # Extract experience context
            start = max(0, i)
            end = min(len(lines), i + 4)
            context = " ".join([l.strip() for l in lines[start:end] if l.strip()])
            
            role = line.strip()
            if len(role) > 60:
                role = role[:60] + "..."
                
            company = "Company"
            company_match = re.search(r'(?i)(at|for|with)\s+([A-Z][A-Za-z0-9\s]+)', line)
            if company_match:
                company = company_match.group(2).strip()
                
            # Date/duration heuristic: e.g. 2018 - 2021, Jan 2020 - Present
            duration_match = re.search(r'(?i)((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|(?:19|20)\d{2})\s*[-–to]\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|(?:19|20)\d{2}|present|current)', context)
            duration = duration_match.group(0) if duration_match else "Duration Not Specified"
            
            experience.append({
                "role": role,
                "company": company,
                "duration": duration,
                "description": context[:300]
            })
            
    # Deduplicate experience entries by company name
    seen_companies = set()
    unique_experience = []
    for exp in experience:
        key = exp["company"].lower()
        if key not in seen_companies and key != "company":
            seen_companies.add(key)
            unique_experience.append(exp)
    
    if not unique_experience and len(experience) > 0:
        unique_experience = experience[:3] # fallback

    # Extract Projects
    projects = []
    project_headers = ["project", "personal project", "academic project", "key project"]
    for i, line in enumerate(lines):
        if any(h in line.lower() for h in project_headers) and len(line.strip()) < 30:
            # Extract project title and description
            start = i + 1
            end = min(len(lines), i + 5)
            proj_desc = "\n".join([lines[j].strip() for j in range(start, end) if lines[j].strip()])
            
            projects.append({
                "title": line.strip(),
                "description": proj_desc[:300],
                "technologies": [s for s in skills if s in proj_desc.lower()]
            })
            
    # Extract Certifications
    certifications = []
    cert_keywords = ["certified", "certification", "aws certified", "microsoft certified", "scrum master", "pmp", "cisco", "ccna", "ccnp", "gcp certified"]
    for line in lines:
        if any(c in line.lower() for c in cert_keywords):
            if len(line.strip()) < 80:
                certifications.append(line.strip())
                
    # Extract Languages
    languages = []
    common_languages = ["english", "spanish", "french", "german", "mandarin", "chinese", "hindi", "arabic", "portuguese", "russian", "japanese", "italian", "korean"]
    for line in lines:
        if "language" in line.lower():
            for lang in common_languages:
                if lang in line.lower() and lang not in languages:
                    languages.append(lang.capitalize())
                    
    # If languages is empty, check for standard keywords elsewhere
    if not languages:
        for lang in common_languages:
            # match language with word boundary in first/last lines
            pattern = r'\b' + re.escape(lang) + r'\b'
            if re.search(pattern, text_lower):
                languages.append(lang.capitalize())
    if not languages:
        languages = ["English"] # default fallback
        
    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills,
        "education": unique_education if unique_education else [{"degree": "Bachelor's Degree", "school": "Not Specified", "year": None}],
        "experience": unique_experience if unique_experience else [{"role": "Not Specified", "company": "Not Specified", "duration": "Not Specified", "description": ""}],
        "projects": projects[:5],
        "certifications": list(set(certifications))[:5],
        "languages": languages[:4],
        "github": github,
        "linkedin": linkedin,
        "portfolio": portfolio,
        "location": location
    }

@app.post("/api/ai/embed")
async def generate_embedding(request: EmbedRequest):
    text = request.text
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text is empty")
        
    if SENTENCE_TRANSFORMERS_AVAILABLE:
        try:
            embedding = model.encode(text).tolist()
            return {"embedding": embedding}
        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            return {"embedding": get_fallback_embedding(text)}
    else:
        return {"embedding": get_fallback_embedding(text)}

@app.post("/api/ai/match")
async def calculate_match(request: MatchFactorRequest):
    # 1. Cosine similarity of Embeddings (Semantic Match)
    resume_embedding = None
    jd_embedding = None
    
    if SENTENCE_TRANSFORMERS_AVAILABLE:
        try:
            resume_embedding = model.encode(request.resume_text)
            jd_embedding = model.encode(request.jd_text)
            overall_sim = cosine_similarity(resume_embedding, jd_embedding)
        except Exception as e:
            logger.error(f"Error encoding during matching: {str(e)}")
            overall_sim = 0.5 # fallback base
    else:
        # fallback string-based similarity if model is not loaded
        r_words = set(request.resume_text.lower().split())
        jd_words = set(request.jd_text.lower().split())
        intersection = r_words.intersection(jd_words)
        overall_sim = float(len(intersection)) / max(len(r_words.union(jd_words)), 1)
        
    # Express overall similarity as score between 0 and 100
    overall_match_percentage = int(overall_sim * 100)
    
    # 2. Skill Match
    jd_skills_lower = [s.lower() for s in request.jd_skills]
    resume_skills_lower = [s.lower() for s in request.resume_skills]
    
    matched_skills = []
    missing_skills = []
    
    if jd_skills_lower:
        for skill in jd_skills_lower:
            if skill in resume_skills_lower:
                matched_skills.append(skill)
            else:
                missing_skills.append(skill)
        skill_match_percentage = int((len(matched_skills) / len(jd_skills_lower)) * 100)
    else:
        # Fallback to general skill overlap if JD has no explicit skills
        skill_match_percentage = 50
        matched_skills = [s for s in resume_skills_lower if s in jd_words]
        missing_skills = []
        
    # 3. Experience Match
    # Extract candidate years of experience from experience texts
    candidate_exp_years = 0.0
    for exp in request.resume_experience:
        duration_str = exp.get("duration", "").lower()
        # Look for numbers of years, e.g. "3 years", "2 yr", "2018 - 2021"
        year_matches = re.findall(r'\b(19|20)\d{2}\b', duration_str)
        if len(year_matches) == 2:
            candidate_exp_years += abs(int(year_matches[1]) - int(year_matches[0]))
        elif "year" in duration_str:
            num_match = re.search(r'(\d+)\s*year', duration_str)
            if num_match:
                candidate_exp_years += float(num_match.group(1))
        elif "present" in duration_str or "current" in duration_str:
            year_match = re.search(r'\b(20)\d{2}\b', duration_str)
            if year_match:
                candidate_exp_years += max(0, 2026 - int(year_match.group(0)))
                
    if candidate_exp_years == 0:
        # Estimate based on resume length/parsing
        candidate_exp_years = float(len(request.resume_experience)) * 1.5
        
    # Calculate Experience score
    req_exp = request.jd_experience_years
    if req_exp == 0:
        experience_match_percentage = 100
    else:
        # If candidate has more or equal experience, 100%. If less, fractional.
        ratio = candidate_exp_years / req_exp
        experience_match_percentage = min(100, int(ratio * 100))
        
    # 4. Education Match
    education_match_percentage = 0
    # Check degree requirements
    jd_edu_lower = request.jd_education.lower()
    resume_degrees = [edu.get("degree", "").lower() for edu in request.resume_education]
    
    if not jd_edu_lower or any(word in jd_edu_lower for word in ["any", "not required", "open"]):
        education_match_percentage = 100
    else:
        # Check hierarchy: phd > master > bachelor
        has_phd = any("phd" in d or "doctor" in d for d in resume_degrees)
        has_master = any("master" in d or "mtech" in d or "m.s" in d or "mba" in d for d in resume_degrees)
        has_bachelor = any("bachelor" in d or "btech" in d or "b.s" in d or "bsc" in d or "degree" in d for d in resume_degrees)
        
        if "phd" in jd_edu_lower or "doctor" in jd_edu_lower:
            if has_phd: education_match_percentage = 100
            elif has_master: education_match_percentage = 70
            elif has_bachelor: education_match_percentage = 40
        elif "master" in jd_edu_lower or "mtech" in jd_edu_lower or "m.s" in jd_edu_lower:
            if has_phd or has_master: education_match_percentage = 100
            elif has_bachelor: education_match_percentage = 70
        else: # bachelor required
            if has_phd or has_master or has_bachelor: education_match_percentage = 100
            else: education_match_percentage = 50
            
    # 5. Keyword Match
    matched_keywords = []
    for kw in request.jd_keywords:
        pattern = r'\b' + re.escape(kw.lower()) + r'\b'
        if re.search(pattern, request.resume_text.lower()):
            matched_keywords.append(kw)
            
    if request.jd_keywords:
        keyword_match_percentage = int((len(matched_keywords) / len(request.jd_keywords)) * 100)
    else:
        keyword_match_percentage = 80 # default
        
    # 6. Projects Match
    # Check technology overlap in project descriptions
    project_skills_match = 0
    if request.resume_projects and request.jd_skills:
        overlap_proj_skills = 0
        for proj in request.resume_projects:
            tech_lower = [t.lower() for t in proj.get("technologies", [])]
            for s in jd_skills_lower:
                if s in tech_lower or s in proj.get("description", "").lower():
                    overlap_proj_skills += 1
        project_skills_match = min(100, int((overlap_proj_skills / len(request.jd_skills)) * 100)) if len(request.jd_skills) > 0 else 100
    else:
        project_skills_match = 70 # default if no projects
        
    # Weighted Match Score
    # Skills = 40%, Experience = 25%, Education = 15%, Keywords = 10%, Projects = 10%
    final_score = int(
        (skill_match_percentage * 0.40) +
        (experience_match_percentage * 0.25) +
        (education_match_percentage * 0.15) +
        (keyword_match_percentage * 0.10) +
        (project_skills_match * 0.10)
    )
    
    # Cap between 0 and 100
    final_score = max(0, min(100, final_score))
    
    # Strengths, Weaknesses, AI Recommendation Generation (Rule-based NLP Engine)
    strengths = []
    weaknesses = []
    
    # Strengths heuristics
    if skill_match_percentage >= 70:
        strengths.append(f"Strong alignment with core technical stack, matching {len(matched_skills)} key skills.")
    elif len(matched_skills) >= 3:
        strengths.append(f"Matches several required technical skills: {', '.join(matched_skills[:3])}.")
        
    if candidate_exp_years >= req_exp and req_exp > 0:
        strengths.append(f"Exceeds/meets the required experience level with {candidate_exp_years:.1f} years of relevant experience.")
    elif candidate_exp_years >= 3:
        strengths.append(f"Possesses a solid professional track record with {candidate_exp_years:.1f} years of experience.")
        
    if education_match_percentage == 100:
        strengths.append("Educational background fully meets or exceeds expectations.")
        
    if len(matched_keywords) > len(request.jd_keywords) / 2 and request.jd_keywords:
        strengths.append("High contextual overlap with key concepts in the job description.")
        
    if not strengths:
        strengths.append("Demonstrates transferable technical skills and academic background.")
        
    # Weaknesses heuristics
    if missing_skills:
        weaknesses.append(f"Lacks explicit mentions of core skills: {', '.join(missing_skills[:3])}.")
    if candidate_exp_years < req_exp:
        weaknesses.append(f"Experience level ({candidate_exp_years:.1f} yrs) is below the requested {req_exp:.1f} years.")
    if education_match_percentage < 70:
        weaknesses.append(f"Educational qualifications do not strictly match the requested '{request.jd_education}'.")
    if len(matched_keywords) <= len(request.jd_keywords) / 3 and request.jd_keywords:
        weaknesses.append("Low direct keyword alignment with job responsibilities.")
        
    if not weaknesses:
        weaknesses.append("No critical gaps identified; candidate appears well-aligned.")

    # Recommendations & Questions Generator
    job_title = "Role"
    # Find role title from JD if possible
    title_match = re.search(r'(?i)(job title|position|role):\s*([A-Za-z0-9\s]+)', request.jd_text)
    if title_match:
        job_title = title_match.group(2).strip()
        
    cand_name = "Candidate"
    
    # Interview Questions
    interview_questions = []
    for skill in matched_skills[:2]:
        interview_questions.append(f"Can you walk us through a challenging project where you successfully implemented {skill.upper()}?")
    for skill in missing_skills[:2]:
        interview_questions.append(f"The role requires familiarity with {skill.upper()}. Do you have self-taught exposure or transferable experience in a similar tool?")
    if candidate_exp_years < req_exp:
        interview_questions.append(f"How has your {candidate_exp_years:.1f} years of experience prepared you to handle tasks typically expected of a candidate with {req_exp} years?")
    else:
        interview_questions.append("Can you describe a situation where you had to lead a project or mentor junior engineers?")
        
    if len(interview_questions) < 3:
        interview_questions.append("What are your strategies for staying up to date with emerging web technologies?")
        interview_questions.append("Can you discuss a system design issue you faced and how you resolved it?")
        
    # AI Summary
    summary = f"The candidate possesses {candidate_exp_years:.1f} years of professional experience with a core skill set in {', '.join(request.resume_skills[:4])}. "
    if matched_skills:
        summary += f"They demonstrate a solid match for this role through their familiarity with {', '.join(matched_skills[:3])}. "
    else:
        summary += "They present a general background but show low overlap with the requested technical stack. "
        
    if education_match_percentage == 100:
        summary += "Their educational background is fully aligned."
        
    # Suitability Rating
    if final_score >= 80:
        suitability = "Highly Suitable"
        hiring_recommendation = "Strong Recommend. Fast-track to technical screening."
        training_rec = "Focus on advanced system architecture, team leadership, and onboarding to project-specific domains."
    elif final_score >= 60:
        suitability = "Suitable"
        hiring_recommendation = "Recommend. Progress to initial recruiter screen to verify depth in missing skill areas."
        training_rec = f"Upskill on: {', '.join(missing_skills[:2]) if missing_skills else 'Domain specific tools'} within the first 30 days."
    else:
        suitability = "Low Suitability"
        hiring_recommendation = "Hold. Review other candidates first, or consider for lower-level roles if available."
        training_rec = f"Requires intensive training in: {', '.join(missing_skills[:3]) if missing_skills else 'Core engineering tools'}."

    # Skill gaps
    skill_gaps = missing_skills if missing_skills else ["No major skill gaps identified."]

    return {
        "overallMatch": final_score,
        "skillMatch": skill_match_percentage,
        "experienceMatch": experience_match_percentage,
        "educationMatch": education_match_percentage,
        "keywordMatch": keyword_match_percentage,
        "projectsMatch": project_skills_match,
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "matchedKeywords": matched_keywords,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "aiRecommendation": {
            "suitability": suitability,
            "interviewQuestions": interview_questions[:5],
            "summary": summary,
            "skillGaps": skill_gaps[:5],
            "trainingRecommendation": training_rec,
            "hiringRecommendation": hiring_recommendation
        }
    }

if __name__ == "__main__":
    import uvicorn
    # Run server on port 5001
    uvicorn.run(app, host="0.0.0.0", port=5001)
