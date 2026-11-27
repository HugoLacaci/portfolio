# Two plain Randomlocke instances (no Soul Link bridge) with private saves, for the "two different seeds" split screen.
$run = 'C:\Projects\portfolio-raw\soul-esmeralda\run'
$rom = 'C:\Projects\Pokemon Soul Esmeralda SoulLink\pokeemerald.gba'
foreach ($p in 's1','s2') {
  Start-Process "$run\mgba\mGBA.exe" -ArgumentList @('-3','-C',"savegamePath=$run\$p\sav",'-C',"savestatePath=$run\$p\sav",'-C',"screenshotPath=$run\$p\shots",'-C','pauseOnFocusLost=0','-C','mute=1','--script',"$run\$p\driver.lua","`"$rom`"")
  Start-Sleep 2
}
