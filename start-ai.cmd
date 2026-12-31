@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "foreach ($name in 'DEEPSEEK_API_KEY','DASHSCOPE_API_KEY') { if ([Environment]::GetEnvironmentVariable($name)) { continue }; $secret = Read-Host ($name + ' (Enter to skip)') -AsSecureString; if ($secret.Length -gt 0) { [Environment]::SetEnvironmentVariable($name, [System.Net.NetworkCredential]::new('', $secret).Password, 'Process') }; $secret.Dispose() }; Write-Host 'InternRadar http://127.0.0.1:8173/'; mvn spring-boot:run"
pause
