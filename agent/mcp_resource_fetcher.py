import asyncio
import aiohttp
import json
from typing import List, Dict, Any, Optional
import os
from dotenv import load_dotenv

load_dotenv()

class MCPResourceFetcher:
    """MCP-based resource fetcher for dynamic learning resource discovery"""
    
    def __init__(self):
        self.github_token = os.getenv("GITHUB_TOKEN")
        self.youtube_api_key = os.getenv("YOUTUBE_API_KEY")
        
    async def fetch_github_resources(self, skills: List[str]) -> List[Dict[str, Any]]:
        """Fetch relevant GitHub repositories for learning"""
        resources = []
        
        for skill in skills[:3]:  # Limit to top 3 skills
            try:
                async with aiohttp.ClientSession() as session:
                    # Search for educational repositories
                    query = f"{skill} tutorial OR {skill} learning OR {skill} course"
                    url = f"https://api.github.com/search/repositories"
                    params = {
                        "q": query,
                        "sort": "stars",
                        "order": "desc",
                        "per_page": 3
                    }
                    
                    headers = {}
                    if self.github_token:
                        headers["Authorization"] = f"token {self.github_token}"
                    
                    async with session.get(url, params=params, headers=headers) as response:
                        if response.status == 200:
                            data = await response.json()
                            for repo in data.get("items", []):
                                resources.append({
                                    "title": repo["name"],
                                    "url": repo["html_url"],
                                    "type": "repository",
                                    "description": repo.get("description", ""),
                                    "stars": repo["stargazers_count"],
                                    "skills_covered": [skill],
                                    "source": "github"
                                })
            except Exception as e:
                print(f"Error fetching GitHub resources for {skill}: {e}")
                
        return resources
    
    async def fetch_youtube_resources(self, skills: List[str]) -> List[Dict[str, Any]]:
        """Fetch relevant YouTube educational content"""
        resources = []
        
        if not self.youtube_api_key:
            return resources
            
        for skill in skills[:2]:  # Limit to top 2 skills
            try:
                async with aiohttp.ClientSession() as session:
                    query = f"{skill} tutorial programming course"
                    url = "https://www.googleapis.com/youtube/v3/search"
                    params = {
                        "part": "snippet",
                        "q": query,
                        "type": "video",
                        "order": "relevance",
                        "maxResults": 3,
                        "key": self.youtube_api_key
                    }
                    
                    async with session.get(url, params=params) as response:
                        if response.status == 200:
                            data = await response.json()
                            for video in data.get("items", []):
                                snippet = video["snippet"]
                                resources.append({
                                    "title": snippet["title"],
                                    "url": f"https://www.youtube.com/watch?v={video['id']['videoId']}",
                                    "type": "video",
                                    "description": snippet["description"][:200] + "...",
                                    "channel": snippet["channelTitle"],
                                    "skills_covered": [skill],
                                    "source": "youtube"
                                })
            except Exception as e:
                print(f"Error fetching YouTube resources for {skill}: {e}")
                
        return resources
    
    async def fetch_curated_resources(self, skills: List[str]) -> List[Dict[str, Any]]:
        """Fetch curated learning resources based on skills"""
        # Curated high-quality resources mapped to skills
        skill_resources = {
            "react": [
                {
                    "title": "React Official Documentation",
                    "url": "https://react.dev/learn",
                    "type": "documentation",
                    "description": "Official React documentation with interactive examples",
                    "skills_covered": ["react", "javascript", "frontend"]
                }
            ],
            "javascript": [
                {
                    "title": "JavaScript.info",
                    "url": "https://javascript.info/",
                    "type": "tutorial",
                    "description": "Modern JavaScript tutorial covering all aspects",
                    "skills_covered": ["javascript", "programming"]
                },
                {
                    "title": "MDN JavaScript Guide",
                    "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
                    "type": "documentation",
                    "description": "Comprehensive JavaScript guide from Mozilla",
                    "skills_covered": ["javascript", "web development"]
                }
            ],
            "python": [
                {
                    "title": "Python.org Tutorial",
                    "url": "https://docs.python.org/3/tutorial/",
                    "type": "tutorial",
                    "description": "Official Python tutorial",
                    "skills_covered": ["python", "programming"]
                }
            ],
            "css": [
                {
                    "title": "CSS Tricks",
                    "url": "https://css-tricks.com/",
                    "type": "resource",
                    "description": "CSS tips, tricks, and techniques",
                    "skills_covered": ["css", "frontend", "web design"]
                }
            ],
            "html": [
                {
                    "title": "MDN HTML Guide",
                    "url": "https://developer.mozilla.org/en-US/docs/Web/HTML",
                    "type": "documentation",
                    "description": "Complete HTML reference and tutorials",
                    "skills_covered": ["html", "web development"]
                }
            ],
            "redux": [
                {
                    "title": "Redux Toolkit",
                    "url": "https://redux-toolkit.js.org/",
                    "type": "documentation",
                    "description": "Modern Redux development with Redux Toolkit",
                    "skills_covered": ["redux", "state management", "react"]
                }
            ],
            "sql": [
                {
                    "title": "SQLBolt",
                    "url": "https://sqlbolt.com/",
                    "type": "interactive",
                    "description": "Interactive SQL lessons and exercises",
                    "skills_covered": ["sql", "database"]
                }
            ],
            "data structures": [
                {
                    "title": "VisuAlgo",
                    "url": "https://visualgo.net/en",
                    "type": "interactive",
                    "description": "Visualizing data structures and algorithms",
                    "skills_covered": ["data structures", "algorithms"]
                }
            ],
            "algorithms": [
                {
                    "title": "LeetCode",
                    "url": "https://leetcode.com/",
                    "type": "practice",
                    "description": "Algorithm practice and coding interviews",
                    "skills_covered": ["algorithms", "problem solving"]
                }
            ]
        }
        
        resources = []
        for skill in skills:
            skill_lower = skill.lower()
            if skill_lower in skill_resources:
                resources.extend(skill_resources[skill_lower])
        
        return resources
    
    async def get_dynamic_resources(self, skills: List[str]) -> List[Dict[str, Any]]:
        """Get learning resources from multiple sources"""
        all_resources = []
        
        # Fetch from different sources concurrently
        tasks = [
            self.fetch_curated_resources(skills),
            self.fetch_github_resources(skills),
            self.fetch_youtube_resources(skills)
        ]
        
        try:
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for result in results:
                if isinstance(result, list):
                    all_resources.extend(result)
                elif isinstance(result, Exception):
                    print(f"Error in resource fetching: {result}")
                    
        except Exception as e:
            print(f"Error in dynamic resource fetching: {e}")
        
        return all_resources
