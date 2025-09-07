from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load employee data (you can replace this with database connection)
def load_employees():
    try:
        with open('employee_data.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        # Return sample data if file doesn't exist
        return [
            {
                "id": "1",
                "name": "John Smith",
                "skills": ["JavaScript", "React", "Node.js", "MongoDB"],
                "role": "Full Stack Developer",
                "experience": "5 years",
                "availability": "40 hours/week",
                "previous_projects": ["E-commerce Platform", "Mobile App"]
            },
            {
                "id": "2", 
                "name": "Sarah Johnson",
                "skills": ["Python", "Django", "PostgreSQL", "AWS"],
                "role": "Backend Developer",
                "experience": "3 years",
                "availability": "35 hours/week",
                "previous_projects": ["API Development", "Data Analytics"]
            }
        ]

def calculate_fit_score(phase_skills, employee_skills):
    """Calculate fit percentage based on skill matching"""
    if not phase_skills or not employee_skills:
        return 0
    
    phase_skills_lower = [skill.lower() for skill in phase_skills]
    employee_skills_lower = [skill.lower() for skill in employee_skills]
    
    matches = sum(1 for skill in phase_skills_lower if skill in employee_skills_lower)
    total_skills = len(phase_skills)
    
    return round((matches / total_skills) * 100) if total_skills > 0 else 0

@app.route('/api/match-employees', methods=['POST'])
def match_employees():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Extract phase information
        phase_id = data.get('phaseId')
        phase_name = data.get('phaseName', '')
        phase_skills = data.get('skills', [])
        phase_description = data.get('description', '')
        phase_duration = data.get('duration', '')
        phase_team_size = data.get('teamSize', 1)
        
        print(f"Processing phase: {phase_name}")
        print(f"Required skills: {phase_skills}")
        
        # Load all employees
        employees = load_employees()
        
        # Calculate fit scores and filter employees
        matched_employees = []
        
        for emp in employees:
            fit_percentage = calculate_fit_score(phase_skills, emp.get('skills', []))
            
            # Only include employees with at least 30% fit
            if fit_percentage >= 30:
                matched_employees.append({
                    'id': emp.get('id'),
                    'name': emp.get('name'),
                    'skills': emp.get('skills', []),
                    'role': emp.get('role', ''),
                    'experience': emp.get('experience', ''),
                    'availability': emp.get('availability', ''),
                    'previous_projects': emp.get('previous_projects', []),
                    'fit_percentage': fit_percentage,
                    'reason': f"Matched {len([s for s in phase_skills if s.lower() in [skill.lower() for skill in emp.get('skills', [])]])} out of {len(phase_skills)} required skills"
                })
        
        # Sort by fit percentage (highest first)
        matched_employees.sort(key=lambda x: x['fit_percentage'], reverse=True)
        
        # Limit to requested team size or top 10
        limit = min(phase_team_size * 2, 10, len(matched_employees))
        matched_employees = matched_employees[:limit]
        
        response = {
            'success': True,
            'phase_id': phase_id,
            'phase_name': phase_name,
            'matched_employees': matched_employees,
            'total_matches': len(matched_employees),
            'requested_team_size': phase_team_size
        }
        
        print(f"Found {len(matched_employees)} matching employees")
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in match_employees: {str(e)}")
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500

@app.route('/api/assign-employee', methods=['POST'])
def assign_employee():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        phase_id = data.get('phaseId')
        employee_id = data.get('employeeId')
        employee_name = data.get('employeeName')
        hours_per_week = data.get('hoursPerWeek', 20)
        
        # Here you would typically update your database
        # For now, we'll just return a success response
        
        response = {
            'success': True,
            'message': f'Employee {employee_name} assigned to phase {phase_id}',
            'phase_id': phase_id,
            'employee_id': employee_id,
            'employee_name': employee_name,
            'hours_per_week': hours_per_week,
            'assigned_at': datetime.now().isoformat()
        }
        
        print(f"Assigned {employee_name} to phase {phase_id}")
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in assign_employee: {str(e)}")
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500

@app.route('/api/complete-phase', methods=['POST'])
def complete_phase():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        phase_id = data.get('phaseId')
        assigned_employees = data.get('assignedEmployees', [])
        
        # Here you would typically update your database to mark phase as completed
        # For now, we'll just return a success response
        
        response = {
            'success': True,
            'message': f'Phase {phase_id} marked as completed',
            'phase_id': phase_id,
            'assigned_employees': assigned_employees,
            'completed_at': datetime.now().isoformat(),
            'completed': True
        }
        
        print(f"Phase {phase_id} completed with {len(assigned_employees)} employees")
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in complete_phase: {str(e)}")
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'employee-matching-api'})

if __name__ == '__main__':
    # Create sample employee data if it doesn't exist
    if not os.path.exists('employee_data.json'):
        sample_employees = [
            {
                "id": "1",
                "name": "John Smith",
                "skills": ["JavaScript", "React", "Node.js", "MongoDB", "Express", "HTML", "CSS"],
                "role": "Full Stack Developer",
                "experience": "5 years",
                "availability": "40 hours/week",
                "previous_projects": ["E-commerce Platform", "Mobile App", "Web Dashboard"]
            },
            {
                "id": "2",
                "name": "Sarah Johnson", 
                "skills": ["Python", "Django", "PostgreSQL", "AWS", "Docker", "Linux"],
                "role": "Backend Developer",
                "experience": "3 years",
                "availability": "35 hours/week",
                "previous_projects": ["API Development", "Data Analytics", "Microservices"]
            },
            {
                "id": "3",
                "name": "Mike Chen",
                "skills": ["React", "Vue.js", "TypeScript", "SASS", "Webpack", "Jest"],
                "role": "Frontend Developer", 
                "experience": "4 years",
                "availability": "40 hours/week",
                "previous_projects": ["UI/UX Design", "Mobile App", "Performance Testing"]
            },
            {
                "id": "4",
                "name": "Emily Davis",
                "skills": ["Java", "Spring Boot", "MySQL", "Redis", "Kubernetes", "CI/CD"],
                "role": "Senior Backend Developer",
                "experience": "7 years", 
                "availability": "40 hours/week",
                "previous_projects": ["Cloud Migration", "DevOps Pipeline", "Security Audit"]
            },
            {
                "id": "5",
                "name": "Alex Rodriguez",
                "skills": ["Machine Learning", "Python", "TensorFlow", "Pandas", "NumPy", "Jupyter"],
                "role": "Data Scientist",
                "experience": "4 years",
                "availability": "30 hours/week",
                "previous_projects": ["ML Model", "Data Analytics", "AI Platform"]
            }
        ]
        
        with open('employee_data.json', 'w') as f:
            json.dump(sample_employees, f, indent=2)
        print("Created sample employee data file")
    
    print("Starting Flask API server on http://localhost:5001")
    app.run(host='0.0.0.0', port=5001, debug=True)
