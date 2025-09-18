import os
import json
import time
from typing import List, Dict, Any
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

class JobAnalyzer:
    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        # Use a different model that might have better rate limits
        self.model = genai.GenerativeModel('gemini-1.5-flash')
        
    
    
        
    async def extract_skills(self, job_description: str) -> List[Dict[str, Any]]:
        """Extract key skills from job description"""
        try:
            prompt = f"""
            Analyze the following job description and extract the key skills required.
            Return the results as a JSON array with the following structure:
            [
                {{
                    "skill": "skill name",
                    "category": "technical|soft|tool|framework",
                    "importance": "high|medium|low",
                    "description": "brief description of the skill"
                }}
            ]
            
            Job Description:
            {job_description}
            
            Focus on:
            - Technical skills (programming languages, frameworks, tools)
            - Soft skills (communication, leadership, problem-solving)
            - Industry-specific knowledge
            - Certifications or qualifications mentioned
            
            Return only valid JSON, no additional text.
            """
            
            response = self.model.generate_content(prompt)
            content = response.text.strip()
            
            # Clean up markdown code blocks and extra text
            import re
            
            # Remove markdown code blocks more aggressively
            if '```' in content:
                # Extract content between code blocks
                match = re.search(r'```(?:json)?\s*(.*?)\s*```', content, re.DOTALL)
                if match:
                    content = match.group(1).strip()
                else:
                    # Fallback: remove all ``` occurrences
                    content = content.replace('```json', '').replace('```', '').strip()
            
            # Additional cleanup for common AI response issues
            # Remove any text before the first [ or {
            json_start = max(content.find('['), content.find('{'))
            if json_start > 0:
                content = content[json_start:]
            
            # Remove any text after the last ] or }
            json_end_bracket = content.rfind(']')
            json_end_brace = content.rfind('}')
            json_end = max(json_end_bracket, json_end_brace)
            if json_end > 0:
                content = content[:json_end + 1]
            
            # Remove common prefixes that AI might add
            content = re.sub(r'^(Here is the|Here are the|The following is|Result:|Output:).*?(\[|\{)', r'\2', content, flags=re.IGNORECASE | re.DOTALL)
            
            # Parse the JSON response
            skills = json.loads(content)
            
            # Validate the response structure
            if not isinstance(skills, list):
                raise ValueError("Response must be a list of skills")
            
            return skills
            
        except json.JSONDecodeError as e:
            print(f"JSON parsing error in skill extraction: {e}")
            raw_content = response.text.strip() if 'response' in locals() else 'No response'
            print(f"Raw response: {raw_content}")
            print(f"Cleaned content: {content if 'content' in locals() else 'No cleaned content'}")
            
            # Debug: Print character codes to identify invisible characters
            if 'content' in locals():
                print(f"Content bytes: {content.encode('utf-8')}")
                print(f"Content length: {len(content)}")
                print(f"First 10 chars: {repr(content[:10])}")
            
            # Fallback: return basic skills structure
            print("Falling back to basic skills extraction")
            return [
                {
                    "skill": "Communication",
                    "category": "soft",
                    "importance": "high",
                    "description": "Essential workplace communication skills"
                },
                {
                    "skill": "Problem Solving",
                    "category": "soft", 
                    "importance": "high",
                    "description": "Analytical and critical thinking abilities"
                }
            ]
        except Exception as e:
            print(f"Error extracting skills: {e}")
            raise Exception(f"Failed to extract skills: {str(e)}")
    
    def _extract_company_name(self, job_description: str) -> str:
        """Extract company name from job description"""
        import re
        
        # Common patterns for company names in job descriptions
        patterns = [
            r"(?:at|@|for)\s+([A-Z][a-zA-Z\s&.,]+?)(?:\s+(?:is|are|seeks|looking|hiring))",
            r"([A-Z][a-zA-Z\s&.,]+?)\s+(?:is|are)\s+(?:seeking|looking|hiring)",
            r"Company:\s*([A-Z][a-zA-Z\s&.,]+?)(?:\n|$)",
            r"([A-Z][a-zA-Z\s&.,]{2,30})\s+(?:team|company|organization)"
        ]
        
        for pattern in patterns:
            match = re.search(pattern, job_description, re.IGNORECASE)
            if match:
                company = match.group(1).strip()
                # Filter out common false positives
                if len(company) > 2 and company.lower() not in ['the', 'our', 'this', 'that', 'we', 'you']:
                    return company
        
        return None

    async def generate_interview_questions(self, job_description: str, skills: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate comprehensive interview questions based on job description and skills"""
        try:
            skills_text = "\n".join([f"- {skill['skill']} ({skill['category']})" for skill in skills])
            
            # Extract company name from job description for company-specific questions
            company_name = self._extract_company_name(job_description)
            
            prompt = f"""
            Based on the job description and required skills, generate 25-30 comprehensive interview questions.
            Include a diverse mix of technical, behavioral, situational, and company-specific questions.
            
            Job Description:
            {job_description}
            
            Required Skills:
            {skills_text}
            
            Company: {company_name if company_name else "Not specified"}
            
            Generate questions in these categories:
            1. Technical questions (40%) - Deep technical knowledge, coding problems, system design, architecture
            2. Behavioral questions (30%) - Past experiences, teamwork, leadership, conflict resolution, learning
            3. Situational questions (20%) - Hypothetical scenarios, problem-solving approaches, crisis management
            4. Company/Role specific (10%) - Understanding of role, company culture fit, industry knowledge
            
            For each question, include:
            - Main question
            - Follow-up question that probes deeper
            - Answer tips for effective responses
            - Study topics to prepare for this question
            - Difficulty level appropriate for the role
            
            If company is specified, research common interview questions asked by that company.
            Include role-specific technical challenges and behavioral scenarios.
            
            Return the results as a JSON array with the following structure:
            [
                {{
                    "question": "the main interview question",
                    "type": "technical|behavioral|situational|company",
                    "difficulty": "easy|medium|hard",
                    "category": "specific skill or area this relates to",
                    "follow_up": "potential follow-up question or deeper probe",
                    "tips": "brief tip for answering this question effectively",
                    "study_topics": ["topic1", "topic2", "topic3"],
                    "common_at_company": true/false
                }}
            ]
            
            Make questions realistic and commonly asked in actual interviews for this role and company.
            Include both basic and advanced questions to cover different experience levels.
            Ensure questions are relevant to the specific job requirements and company culture.
            Return only valid JSON, no additional text.
            """
            
            response = self.model.generate_content(prompt)
            content = response.text.strip()
            
            # Clean up markdown code blocks and extra text
            import re
            
            # Remove markdown code blocks more aggressively
            if '```' in content:
                # Extract content between code blocks
                match = re.search(r'```(?:json)?\s*(.*?)\s*```', content, re.DOTALL)
                if match:
                    content = match.group(1).strip()
                else:
                    # Fallback: remove all ``` occurrences
                    content = content.replace('```json', '').replace('```', '').strip()
            
            # Additional cleanup for common AI response issues
            # Remove any text before the first [ or {
            json_start = max(content.find('['), content.find('{'))
            if json_start > 0:
                content = content[json_start:]
            
            # Remove any text after the last ] or }
            json_end_bracket = content.rfind(']')
            json_end_brace = content.rfind('}')
            json_end = max(json_end_bracket, json_end_brace)
            if json_end > 0:
                content = content[:json_end + 1]
            
            # Remove common prefixes that AI might add
            content = re.sub(r'^(Here is the|Here are the|The following is|Result:|Output:).*?(\[|\{)', r'\2', content, flags=re.IGNORECASE | re.DOTALL)
            
            # Parse JSON response
            questions = json.loads(content)
            
            # Validate the response structure
            if not isinstance(questions, list):
                raise ValueError("Response must be a list of questions")
            
            return questions
            
        except json.JSONDecodeError as e:
            print(f"JSON parsing error in interview questions: {e}")
            print(f"Raw response: {content if 'content' in locals() else 'No content'}")
            
            # Fallback: return basic interview questions
            print("Falling back to basic interview questions")
            return [
                {
                    "question": "Tell me about yourself and your background.",
                    "type": "behavioral",
                    "difficulty": "easy",
                    "category": "general",
                    "follow_up": "What specific experiences led you to apply for this role?",
                    "tips": "Focus on relevant experiences and skills that match the job requirements",
                    "study_topics": ["personal branding", "career summary"],
                    "common_at_company": False
                },
                {
                    "question": "Why are you interested in this position?",
                    "type": "behavioral", 
                    "difficulty": "easy",
                    "category": "motivation",
                    "follow_up": "What do you hope to achieve in this role?",
                    "tips": "Connect your interests to the company's mission and role requirements",
                    "study_topics": ["company research", "role analysis"],
                    "common_at_company": True
                }
            ]
        except Exception as e:
            print(f"Error generating interview questions: {e}")
            raise Exception(f"Failed to generate interview questions: {str(e)}")
    
    async def generate_summary(self, job_description: str, skills: List[Dict[str, Any]]) -> str:
        """Generate a summary of the job requirements and key insights"""
        try:
            skills_text = "\n".join([f"- {skill['skill']} ({skill['importance']} priority)" for skill in skills])
            
            prompt = f"""
            Create a concise summary of this job opportunity, highlighting:
            1. Key requirements and responsibilities
            2. Most important skills needed
            3. Career growth potential
            4. Any red flags or concerns
            
            Job Description:
            {job_description}
            
            Extracted Skills:
            {skills_text}
            
            Provide a 2-3 paragraph summary that would help a candidate understand if this role is a good fit.
            """
            
            response = self.model.generate_content(prompt)
            summary = response.text.strip()
            
            # Check if the response is meaningful
            if not summary or len(summary) < 50:
                return "Unable to generate a meaningful summary. Please try again with a more detailed job description."
            
            return summary
            
        except Exception as e:
            print(f"Error generating summary: {e}")
            print(f"Job description length: {len(job_description)}")
            print(f"Skills count: {len(skills)}")
            raise Exception(f"Failed to generate summary: {str(e)}") 