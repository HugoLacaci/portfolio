-- Live-control driver for mGBA (reads commands from <run>/<INST>/cmd.txt, executes them frame by frame).
-- Commands (one per line): hold KEY N | tap KEY | wait N | mash KEY N | shot name | save name | load name | say text
-- INST and RUN must be set by a tiny wrapper script before dofile()'ing this one.
local K = C.GBA_KEY
local base = RUN .. "/" .. INST .. "/"
local queue, cur, frame, lastPoll = {}, nil, 0, 0
local logf = io.open(base .. "driver.log", "a")
local function say(s) logf:write(string.format("[%d] %s\n", frame, s)); logf:flush() end
local function mask(name) return 1 << K[name] end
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
  end
end
callbacks:add("frame", function()
  frame = frame + 1
  if frame - lastPoll >= 10 then lastPoll = frame; poll() end
  if not cur and #queue > 0 then start(table.remove(queue, 1)) end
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
