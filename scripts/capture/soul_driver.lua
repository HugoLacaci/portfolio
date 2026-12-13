-- Live-control driver for mGBA (reads commands from <run>/<INST>/cmd.txt, executes them frame by frame).
-- Commands (one per line): hold KEY[+KEY] N | w16 ADDR VAL | r16 ADDR | tap KEY | wait N | mash KEY N | shot name | save name | load name | say text
-- INST and RUN must be set by a tiny wrapper script before dofile()'ing this one.
local K = C.GBA_KEY
local base = RUN .. "/" .. INST .. "/"
local queue, cur, frame, lastPoll = {}, nil, 0, 0
local logf = io.open(base .. "driver.log", "a")
local function say(s) logf:write(string.format("[%d] %s\n", frame, s)); logf:flush() end
local function mask(name) local m = 0; for k in name:gmatch("[^+]+") do m = m | (1 << K[k]) end; return m end
local function push(line)
  local c, a, b = line:match("^(%S+)%s*(%S*)%s*(%S*)")
  if not c then return end
  queue[#queue + 1] = {c = c, a = a, b = tonumber(b), line = line}
end
local function poll()
  local f = io.open(base .. "cmd.txt", "r"); if not f then return end
  local t = f:read("*a"); f:close()
  if t and #t > 0 then
    io.open(base .. "cmd.txt", "w"):close()
    for line in t:gmatch("[^\r\n]+") do push(line) end
  end
end
local function start(a)
  if a.c == "hold" then cur = {keys = mask(a.a), n = a.b}
  elseif a.c == "tap" then cur = {keys = mask(a.a), n = 5, tail = 6}
  elseif a.c == "wait" then cur = {keys = 0, n = tonumber(a.a)}
  elseif a.c == "mash" then cur = {mash = mask(a.a), n = a.b}
  elseif a.c == "shot" then emu:screenshot(base .. "shots/" .. a.a .. ".png"); say("shot " .. a.a)
  elseif a.c == "save" then emu:saveStateFile(base .. a.a .. ".ss0"); say("saved " .. a.a)
  elseif a.c == "load" then emu:loadStateFile(base .. a.a .. ".ss0"); say("loaded " .. a.a)
  elseif a.c == "say" then say(a.line)
  elseif a.c == "stepenc" then
    -- stepenc CB2ADDR OVERWORLDCB2 [MAXSTEPS]: walk DOWN/UP one tile at a time until gMain.callback2 leaves the overworld (wild encounter)
    local _, addr, val, mx = a.line:match("^(%S+)%s+(%S+)%s+(%S+)%s*(%S*)")
    cur = {stepenc = true, addr = tonumber(addr), val = tonumber(val), left = tonumber(mx) or 60, phase = 0, n = 1}
  elseif a.c == "waitb" then
    -- waitb ADDR VAL [MAXFRAMES]: idle until read8(ADDR) == VAL
    local _, addr, val, mx = a.line:match("^(%S+)%s+(%S+)%s+(%S+)%s*(%S*)")
    cur = {waitfn = true, byte = true, addr = tonumber(addr), val = tonumber(val), left = tonumber(mx) or 3600}
  elseif a.c == "tapuntil" then
    -- tapuntil KEY ADDR VAL PERIOD [MAXFRAMES]: tap KEY every PERIOD frames until (read32(ADDR) & ~1) == VAL
    local _, key, addr, val, per, mx = a.line:match("^(%S+)%s+(%S+)%s+(%S+)%s+(%S+)%s+(%S+)%s*(%S*)")
    cur = {waitfn = true, tapkey = mask(key), period = tonumber(per), t = 0, addr = tonumber(addr), val = tonumber(val), left = tonumber(mx) or 3600}
  elseif a.c == "waitfn" then
    -- waitfn ADDR VAL [MAXFRAMES]: idle until (read32(ADDR) & ~1) == VAL (e.g. battle controller reaches the action menu)
    local _, addr, val, mx = a.line:match("^(%S+)%s+(%S+)%s+(%S+)%s*(%S*)")
    cur = {waitfn = true, addr = tonumber(addr), val = tonumber(val), left = tonumber(mx) or 3600}
  elseif a.c == "w16" then emu:write16(tonumber(a.a), a.b); say("w16 " .. a.a .. " " .. a.b)
  elseif a.c == "r16" then say("r16 " .. a.a .. " = " .. emu:read16(tonumber(a.a)))
  end
end
callbacks:add("frame", function()
  frame = frame + 1
  if frame - lastPoll >= 10 then lastPoll = frame; poll() end
  if not cur and #queue > 0 then start(table.remove(queue, 1)) end
  if cur and cur.waitfn then
    emu:setKeys(0)
    if cur.tapkey then cur.t = cur.t + 1; if (cur.t % cur.period) < 5 then emu:setKeys(cur.tapkey) end end
    local v = cur.byte and emu:read8(cur.addr) or (emu:read32(cur.addr) & ~1)
    if v == cur.val then say("waitfn ok"); cur = nil; return end
    cur.left = cur.left - 1
    if cur.left <= 0 then say("waitfn timeout"); cur = nil end
    return
  end
  if cur and cur.stepenc then
    if (emu:read32(cur.addr) & ~1) ~= cur.val then emu:setKeys(0); say("encounter"); cur = nil; return end
    cur.n = cur.n - 1
    if cur.n <= 0 then
      cur.phase = cur.phase + 1; cur.left = cur.left - 1
      if cur.left <= 0 then emu:setKeys(0); say("noencounter"); cur = nil; return end
      cur.n = 16
    end
    emu:setKeys((cur.phase % 2 == 1) and mask("DOWN") or mask("UP"))
    return
  end
  if cur then
    local k = cur.keys or 0
    if cur.mash then k = ((cur.n % 12) < 5) and cur.mash or 0 end
    emu:setKeys(k)
    cur.n = cur.n - 1
    if cur.n <= 0 then
      if cur.tail then cur = {keys = 0, n = cur.tail} else cur = nil; emu:setKeys(0) end
    end
  end
end)
say("driver ready " .. INST)
