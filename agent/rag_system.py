import os
import json
import asyncio
import time
from typing import List, Dict, Any
import google.generativeai as genai
from dotenv import load_dotenv
from .mcp_resource_fetcher import MCPResourceFetcher

load_dotenv()

class RAGSystem:
    def __init__(self):
        # Initialize MCP resource fetcher for dynamic learning resources
        self.mcp_fetcher = MCPResourceFetcher()
        
        # Initialize Gemini
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        # Use a different model that might have better rate limits
        self.model = genai.GenerativeModel('gemini-1.5-flash')
        
    
    async def get_learning_resources(self, job_description: str, skills: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Retrieve relevant learning resources using MCP and AI-based matching"""
        try:
            # Extract skill names for dynamic resource fetching
            skill_names = [skill['skill'].lower() for skill in skills]
            
            # Fetch dynamic resources using MCP
            dynamic_resources = await self.mcp_fetcher.get_dynamic_resources(skill_names)
            
            # Use AI to enhance and rank the resources
            enhanced_resources = await self._enhance_resources_with_ai(
                job_description, skills, dynamic_resources
            )
            
            return enhanced_resources
            
        except Exception as e:
            print(f"Error retrieving learning resources: {e}")
            raise Exception(f"Failed to retrieve learning resources: {str(e)}")
    
    async def _enhance_resources_with_ai(self, job_description: str, skills: List[Dict[str, Any]], resources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Use AI to enhance and rank learning resources"""
        try:
            skills_text = "\n".join([f"- {skill['skill']} ({skill['importance']})" for skill in skills])
            resources_text = "\n".join([f"- {r['title']}: {r['description']} [Skills: {', '.join(r.get('skills_covered', r.get('skills', [])))}]" for r in resources])
            
            prompt = f"""
            Based on the job description and required skills, analyze and rank the provided learning resources.
            For each resource, provide:
            1. Relevance score (1-10)
            2. Learning path recommendation
            3. Estimated time to complete
            4. Priority level for this job
            
            Job Description:
            {job_description}
            
            Required Skills:
            {skills_text}
            
            Available Resources:
            {resources_text}
            
            Return the results as a JSON array with enhanced information:
            [
                {{
                    "title": "resource title",
                    "url": "resource url",
                    "type": "course|tutorial|certification|guide",
                    "relevance_score": 8,
                    "estimated_time": "2-3 weeks",
                    "priority": "high|medium|low",
                    "learning_path": "description of how this fits into learning journey",
                    "skills_covered": ["skill1", "skill2"]
                }}
            ]
            
            Return only valid JSON, no additional text.
            """
            
            response = self.model.generate_content(prompt)
            content = response.text.strip()
            
            # Clean up markdown code blocks if present
            import re
            # Remove markdown code blocks
            content = re.sub(r'^```(?:json)?\s*', '', content)
            content = re.sub(r'\s*```$', '', content)
            content = content.strip()
            
            enhanced_resources = json.loads(content)
            return enhanced_resources
            
        except Exception as e:
            print(f"Error enhancing resources: {e}")
            raise Exception(f"Failed to enhance learning resources: {str(e)}") 