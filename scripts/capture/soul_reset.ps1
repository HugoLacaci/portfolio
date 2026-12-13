param([int]$fps=60)
# Stops this session's emulators and relay (by PID, only those launched from the portfolio-raw run dir / game server path), restores pre-faint room state, restarts.
$run = 'C:\Projects\portfolio-raw\soul-esmeralda\run'
Get-CimInstance Win32_Process -Filter "Name='mGBA.exe'" | Where-Object { $_.CommandLine -like "*portfolio-raw\soul-esmeralda\run*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Confirm:$false }
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -like "*Soul Esmeralda SoulLink\soullink\server\server.js*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Confirm:$false }
Start-Sleep 1
Copy-Item "$run\server\rooms.prefaint.json" "$run\server\rooms.json" -Force
$env:SOULLINK_HOST='127.0.0.1'; $env:SOULLINK_PORT='7790'; $env:SOULLINK_DATA="$run\server\rooms.json"
Start-Process node -ArgumentList '"C:\Projects\Pokemon Soul Esmeralda SoulLink\soullink\server\server.js"' -RedirectStandardOutput "$run\server\server2.out" -RedirectStandardError "$run\server\server2.err" -WindowStyle Hidden
Start-Sleep 2
& "$PSScriptRoot\soul_start_fps.ps1" -fps $fps
Start-Sleep 4
'reset done'
