param([int]$fps=60)
$run = 'C:\Projects\portfolio-raw\soul-esmeralda\run'
$rom = 'C:\Projects\Pokemon Soul Esmeralda SoulLink\pokeemerald.gba'
foreach ($p in 'p1','p2') {
  Start-Process "$run\mgba\mGBA.exe" -ArgumentList @('-3','-C',"savegamePath=$run\$p\sav",'-C',"savestatePath=$run\$p\sav",'-C',"screenshotPath=$run\$p\shots",'-C','pauseOnFocusLost=0','-C','mute=1','-C',"fpsTarget=$fps",'--script',"$run\$p\lua\soullink.lua",'--script',"$run\$p\driver.lua","`"$rom`"")
  Start-Sleep 2
}
