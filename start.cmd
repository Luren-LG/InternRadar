@echo off
cd /d "%~dp0"
echo InternRadar http://127.0.0.1:8173/
call mvn spring-boot:run
pause
