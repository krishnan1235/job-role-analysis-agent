from typing import Dict, Any, List
from agent.analyzer import JobAnalyzer
from agent.rag_system import RAGSystem
import asyncio

class AIService:
    """Centralized AI service for job analysis"""
    
    def __init__(self):
        self.analyzer = JobAnalyzer()
        self.rag_system = RAGSystem()
    
    async def analyze_job_complete(self, job_description: str) -> Dict[str, Any]:
        """Complete job analysis pipeline"""
        try:
            # Extract skills first
            skills = await self.analyzer.extract_skills(job_description)
            
            # Generate summary and questions in parallel
            summary_task = self.analyzer.generate_summary(job_description, skills)
            questions_task = self.analyzer.generate_interview_questions(job_description, skills)
            resources_task = self.rag_system.get_learning_resources(job_description, skills)
            
            # Wait for all tasks to complete
            summary, questions, resources = await asyncio.gather(
                summary_task, questions_task, resources_task
            )
            
            return {
                "summary": summary,
                "skills": skills,
                "interview_questions": questions,
                "learning_resources": resources
            }
            
        except Exception as e:
            raise Exception(f"Job analysis failed: {str(e)}")
