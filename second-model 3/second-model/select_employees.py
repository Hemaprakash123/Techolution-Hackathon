import json
from datetime import datetime

def parse_date_range(date_range_str):
    start_str, end_str = date_range_str.split(' to ')
    return datetime.fromisoformat(start_str), datetime.fromisoformat(end_str)

def compute_match_score(employee, phase_skills, phase_tech_stack, phase_duration):
    skill_matches = len(set(employee['skill_set']).intersection(set(phase_skills)))
    tech_matches = len(set(employee['skill_set']).intersection(set(phase_tech_stack)))
    
    emp_start, emp_end = parse_date_range(employee['availability'])
    phase_start, phase_end = parse_date_range(phase_duration)
    availability_overlap = max(0, (min(emp_end, phase_end) - max(emp_start, phase_start)).days)
    
    project_match = sum(1 for proj in employee['previous_projects'] for skill in phase_skills + phase_tech_stack if skill.lower() in proj.lower())

    role_score = 1 if employee['employee_role'] == 'Full Time' else (0.5 if employee['employee_role'] == 'Part Time' else 0.3)
    salary_score = 1 / (employee['salary'] + 1)
    
    total_score = (
        (skill_matches * 5) +
        (tech_matches * 3) +
        (availability_overlap * 0.1) +
        (project_match * 2) +
        (role_score * 3) +
        (salary_score * 10)
    )
    
    explanation = (
        f"Matched {skill_matches} required skills, {tech_matches} tech stack matches, "
        f"availability overlap of {availability_overlap} days, {project_match} relevant previous projects, "
        f"role: {employee['employee_role']}, salary: {employee['salary']}"
    )
    
    return total_score, explanation

def main():
    with open('employee.json') as f:
        employees = json.load(f)

    with open('phases.json') as f:
        phases = json.load(f)

    fixed_phase_duration = "2025-09-01 to 2025-12-31"

    output = []

    for phase in phases:
        phase_skills = [skill['skill_name'] for skill in phase['skills']]
        tech_stack = phase.get('tech_stack', [])
        team_size = sum(skill['team_size'] for skill in phase['skills'])
        
        scored_employees = []
        for emp in employees:
            score, explanation = compute_match_score(emp, phase_skills, tech_stack, fixed_phase_duration)
            scored_employees.append((score, emp, explanation))
        
        top_employees = sorted(scored_employees, key=lambda x: x[0], reverse=True)[:team_size + 1]
        
        selected = []
        for _, emp, reason in top_employees:
            selected.append({
                "employee_name": emp['employee_name'],
                "reason": reason
            })
        
        output.append({
            "phase_name": phase['name'],
            "selected_employees": selected
        })

    with open('phase_employee_selection.json', 'w') as out_f:
        json.dump(output, out_f, indent=2)

    print("✅ Employee selection complete. See phase_employee_selection.json")

if __name__ == "__main__":
    main()