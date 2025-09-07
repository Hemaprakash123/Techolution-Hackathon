@echo off
echo Setting up authentication system...
echo.

echo Running authentication test...
node backend/test_auth.js

echo.
echo Authentication setup complete!
echo.
echo Test credentials:
echo Email: test@example.com
echo Username: testuser  
echo Password: password123
echo.
pause

