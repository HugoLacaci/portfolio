# Starts Lexa with an isolated, empty profile (APPDATA/LOCALAPPDATA redirected) so the user's history/settings never appear.
$p = 'C:\Projects\portfolio-raw\lexa\run\profile'
New-Item -ItemType Directory -Force "$p\Roaming","$p\Local" | Out-Null
$env:APPDATA = "$p\Roaming"; $env:LOCALAPPDATA = "$p\Local"
Start-Process 'C:\Projects\lexa\src-tauri\target\release\lexa.exe'
