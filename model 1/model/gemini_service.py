# import requests
# import json
# import re

# API_KEY = "AIzaSyA68PkPYOHzFWfIfAwKKn2VVOve8kbxT4I"  # Replace with your Gemini API key
# MODEL = "gemini-2.0-flash"

# def analyze_text_with_gemini(text):
#     url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}"
    
#     headers = {"Content-Type": "application/json"}
    
#     payload = {
#         "contents": [
#             {
#                 "parts": [
#                     {
#                         "text": f"""
# You are a professional project manager. Analyze the following PDF text. Generate JSON ONLY in EXACT format:

# Text:
# {text}

# Generate:
# 1. Skill set required for the problem statement
# 2. Expected phases in the project
# 3. For each phase, list skills required and number of employees for each skill
# 4. End date of the project
# 5. Estimated cost
# 6. Priority based on duration and cost

# JSON format:
# {{
#     "problem_statement": "...",
#     "end_date": "...",
#     "priority": "...",
#     "budget": 0,
#     "phases": [
#         {{
#             "name": "...",
#             "skills": [
#                 {{
#                     "skill_name": "...",
#                     "team_size": 0
#                 }}
#             ],
#             "duration": 0
#         }}
#     ]
# }}

# Do NOT include explanations or extra text. Only valid JSON.
# """
#                     }
#                 ]
#             }
#         ],
#         "generation_config": {
#             "temperature": 0.0,
#             "candidate_count": 1
#         }
#     }

#     response = requests.post(url, headers=headers, json=payload)
    
#     if response.status_code != 200:
#         print("Gemini API Error:", response.status_code, response.text)
#         return None
    
#     return response.json()


# def extract_first_json(content):
#     if not content:
#         return None
    
#     # Remove ```json or ``` and strip whitespace
#     cleaned = re.sub(r'```json|```', '', content).strip()
    
#     # Try parsing JSON directly
#     try:
#         return json.loads(cleaned)
#     except json.JSONDecodeError:
#         # Fallback: find first { ... } using regex
#         match = re.search(r'\{.*\}', cleaned, re.DOTALL)
#         if match:
#             try:
#                 return json.loads(match.group())
#             except:
#                 return None
#     return None


# def parse_gemini_response(response_json):
#     if response_json is None:
#         return None
#     try:
#         print("=== Raw Gemini Response ===")
#         print(json.dumps(response_json, indent=2))

#         candidates = response_json.get("candidates")
#         if not candidates or len(candidates) == 0:
#             print("No candidates found")
#             return None

#         content_parts = candidates[0].get("content", {}).get("parts", [])
#         if not content_parts:
#             print("No content parts found")
#             return None

#         text = content_parts[0].get("text", "")
#         project_data = extract_first_json(text)

#         if project_data is None:
#             print("Failed to extract JSON from content")
#         return project_data

#     except Exception as e:
#         print("Error parsing Gemini response:", e)
#         return None
import requests
import json
import re

API_KEY = "AIzaSyC7Pemc3YCEmpKw5pTVmvzfHi2i_cF_b5Q"  # Replace with your valid API key
MODEL = "gemini-2.0-flash"

def analyze_text_with_gemini(text):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}"
    
    headers = {"Content-Type": "application/json"}
    
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": f"""
You are a professional project manager and software engineer.

Analyze the following PDF text and generate ONLY valid JSON in EXACT format described below.

Text:
{text}

Instructions:
1. Extract the problem statement.
2. Generate the end date of the project.
3. Generate the estimated budget in USD.
4. Generate priority based on duration and cost (Low, Medium, High).
5. Generate expected project phases.
6. For each phase:
   - Name of the phase
   - Duration in hours (integer)
   - For each skill required:
       - Skill name
       - Tech stack (realistic tools/frameworks)
       - Team size (number of people)

JSON format to return ONLY:
{{
    "problem_statement": "...",
    "end_date": "...",
    "priority": "...",
    "budget": 0,
    "phases": [
        {{
            "name": "...",
            "duration": 0,
            "skills": [
                {{
                    "skill_name": "...",
                    "tech_stack": ["..."],
                    "team_size": 0
                }}
            ]
        }}
    ]
}}

Do NOT include any explanations or extra text.
"""
                    }
                ]
            }
        ],
        "generation_config": {
            "temperature": 0.0,
            "candidate_count": 1
        }
    }

    response = requests.post(url, headers=headers, json=payload)
    
    if response.status_code != 200:
        print("Gemini API Error:", response.status_code, response.text)
        return None
    
    return response.json()


def extract_first_json(content):
    if not content:
        return None
    
    cleaned = re.sub(r'```json|```', '', content).strip()
    
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}', cleaned, re.DOTALL)
        if match:
            try:
                return json.loads(match.group())
            except:
                return None
    return None


def parse_gemini_response(response_json):
    if response_json is None:
        return None
    try:
        print("=== Raw Gemini Response ===")
        print(json.dumps(response_json, indent=2))

        candidates = response_json.get("candidates")
        if not candidates or len(candidates) == 0:
            print("No candidates found")
            return None

        content_parts = candidates[0].get("content", {}).get("parts", [])
        if not content_parts:
            print("No content parts found")
            return None

        text = content_parts[0].get("text", "")
        project_data = extract_first_json(text)

        if project_data is None:
            print("Failed to extract JSON from content")
        return project_data

    except Exception as e:
        print("Error parsing Gemini response:", e)
        return None