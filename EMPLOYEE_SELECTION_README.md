# Employee Selection Feature

This feature allows you to select employees for each phase of a project using AI-powered matching. Employees assigned to one phase will not appear in subsequent phase selections to ensure proper resource allocation.

## How It Works

1. **Phase Selection**: Each project phase has a "Select" button beside it
2. **AI Matching**: When you click "Select", the system calls an external AI service to find the best matching employees
3. **Employee Assignment**: You can assign employees to phases, and they won't appear in other phase selections
4. **Conflict Prevention**: The system prevents double-booking employees across overlapping phases

## Backend API Endpoints

### POST `/api/projects/:id/select-candidates`
- **Purpose**: Get AI-recommended employees for a specific phase
- **Body**: `{ phaseIndex: number, topN: number }`
- **Response**: `{ candidates: [...], phaseIndex: number, phaseName: string }`

### POST `/api/projects/:id/assign-phase`
- **Purpose**: Assign selected employees to a phase
- **Body**: `{ phaseIndex: number, employeeIds: [string], hoursPerWeek: number }`
- **Response**: `{ message: string, project: object }`

## External AI Service

The system uses an external FastAPI service running on `http://127.0.0.1:8000` for employee selection.

### Starting the Service

```bash
# From the project root directory
python start_employee_service.py
```

Or manually:
```bash
cd "second-model 2/second-model"
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

### Service Endpoint

- **GET** `http://127.0.0.1:8000/select_employees`
- **Purpose**: Returns AI-selected employees for all phases
- **Response**: Array of phase objects with selected employees

## Frontend Components

### ProjectDetail.jsx
- Main project page with phase display
- "Select" button for each phase
- Shows assigned employees for each phase

### CandidateModal.jsx
- Modal for displaying candidate employees
- Shows fit percentage and reasoning
- Prevents assignment of already-assigned employees

## Features

✅ **AI-Powered Matching**: Uses semantic similarity and skill matching
✅ **Conflict Prevention**: Employees can't be assigned to multiple overlapping phases
✅ **Real-time Updates**: Project state updates immediately after assignment
✅ **Fit Scoring**: Shows how well each employee matches the phase requirements
✅ **Availability Checking**: Considers employee availability and current commitments

## Usage

1. Navigate to a project detail page
2. Click "Select" next to any phase
3. Review the AI-recommended candidates
4. Click "Assign" next to the employee you want to assign
5. The employee will be assigned to that phase and won't appear in other phase selections

## Configuration

The external service URL can be configured via environment variable:
```bash
export SELECTOR_URL=http://127.0.0.1:8000/select_employees
```

## Troubleshooting

- **Service not responding**: Make sure the employee selection service is running on port 8000
- **No candidates found**: Check if employees exist in the database and have the required skills
- **Assignment conflicts**: The system will show error messages if there are scheduling conflicts
