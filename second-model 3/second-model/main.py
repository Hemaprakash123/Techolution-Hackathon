from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from sentence_transformers import SentenceTransformer, util
from datetime import datetime
from pymongo import MongoClient
import certifi

app = FastAPI()

@app.get("/health")
def health():
    return {"status": "ok"}


# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')




MONGO_URI = 'mongodb+srv://hemaprakash:hemaprakash123$@cluster0.dp4do.mongodb.net/Hackathon-techolution?retryWrites=true&w=majority&appName=Cluster0'
client = MongoClient(MONGO_URI, tlsCAFile=certifi.where())
db = client['Hackathon-techolution']


def parse_date_range(date_range_str):
    start_str, end_str = date_range_str.split(' to ')
    return datetime.fromisoformat(start_str), datetime.fromisoformat(end_str)


def availability_overlap(emp_avail, phase_duration):
    emp_start, emp_end = parse_date_range(emp_avail)
    phase_start, phase_end = parse_date_range(phase_duration)
    overlap_days = max(0, (min(emp_end, phase_end) - max(emp_start, phase_start)).days)
    total_phase_days = (phase_end - phase_start).days
    return round(overlap_days / total_phase_days, 2) if total_phase_days else 0


class Skill(BaseModel):
    skill_name: str
    team_size: int


class PhaseObject(BaseModel):
    _id: int
    duration: int
    name: str
    skills: List[Skill]
    tech_stack: List[str]


@app.post("/analyze_phase")
def analyze_phase(phase: PhaseObject):
    employees = list(db.employees.find({}, {'_id': 0}))

    phase_skills = [skill.skill_name for skill in phase.skills]
    tech_stack = phase.tech_stack
    phase_text = "Skills: " + ", ".join(phase_skills + tech_stack)
    phase_embedding = model.encode(phase_text, convert_to_tensor=True)

    fixed_phase_duration = "2025-09-01 to 2025-12-31"
    default_availability = fixed_phase_duration
    selected_employees = []

    final_selected = []

    for skill in phase.skills:
        skill_name = skill.skill_name
        team_size = skill.team_size

        candidates = []
        for emp in employees:
            availability = emp.get('availability', default_availability)

            emp_text = (
                "Skills: " + ", ".join(emp.get('skill_set', [])) +
                "; Previous projects: " + ", ".join(emp.get('previous_projects', [])) +
                f"; Role: {emp.get('employee_role', '')}"
            )
            emp_embedding = model.encode(emp_text, convert_to_tensor=True)

            similarity = util.cos_sim(phase_embedding, emp_embedding).item()
            availability_pct = availability_overlap(availability, fixed_phase_duration)
            tech_matches = len(set(tech_stack).intersection(set(emp.get('skill_set', []))))
            tech_match_ratio = tech_matches / max(len(tech_stack), 1)

            percentage_fit = round(
                tech_match_ratio * 0.5 * 100 +       # 50% weight for tech stack match
                similarity * 0.25 * 100 +           # 25% weight for semantic similarity
                availability_pct * 0.25 * 100,      # 25% weight for availability
                2
            )

            if skill_name in emp.get('skill_set', []):
                candidates.append({
                    "employee_name": emp.get('employee_name', 'Unknown'),
                    "percentage_fit": percentage_fit,
                    "availability_pct": availability_pct,
                    "tech_match_count": tech_matches,
                    "role": emp.get('employee_role', 'Unknown'),
                    "salary": emp.get('salary', 0)
                })

        top_candidates = sorted(candidates, key=lambda x: x['percentage_fit'], reverse=True)[: team_size + 1]

        final_selected.extend(top_candidates)

    return {"selected_employees": final_selected}


class AssignEmployeeRequest(BaseModel):
    phase_id: str
    employee_name: str
    role: str
    hours_per_week: int = 20


@app.post("/assign_employee")
def assign_employee(request: AssignEmployeeRequest):
    try:
        # Update the project's phase with assigned employee
        result = db.projects.update_one(
            {"phases._id": request.phase_id},
            {
                "$push": {
                    "phases.$.selectedEmployees": {
                        "employee_name": request.employee_name,
                        "role": request.role,
                        "hours_per_week": request.hours_per_week,
                        "assigned_at": datetime.now().isoformat()
                    }
                }
            }
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": f"Employee {request.employee_name} assigned to phase {request.phase_id}",
                "phase_id": request.phase_id,
                "employee_name": request.employee_name,
                "role": request.role,
                "hours_per_week": request.hours_per_week
            }
        else:
            return {
                "success": False,
                "message": "Failed to assign employee - phase not found"
            }
    except Exception as e:
        return {
            "success": False,
            "message": f"Error assigning employee: {str(e)}"
        }


class CompletePhaseRequest(BaseModel):
    phase_id: str
    assigned_employees: List[dict]


@app.post("/complete_phase")
def complete_phase(request: CompletePhaseRequest):
    try:
        # Mark phase as completed
        result = db.projects.update_one(
            {"phases._id": request.phase_id},
            {
                "$set": {
                    "phases.$.completed": True,
                    "phases.$.completed_at": datetime.now().isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": f"Phase {request.phase_id} marked as completed",
                "phase_id": request.phase_id,
                "completed": True,
                "completed_at": datetime.now().isoformat()
            }
        else:
            return {
                "success": False,
                "message": "Failed to complete phase - phase not found"
            }
    except Exception as e:
        return {
            "success": False,
            "message": f"Error completing phase: {str(e)}"
        }