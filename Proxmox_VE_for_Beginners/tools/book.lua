-- Pandoc Lua filter for HTREASURE book builds.
-- * Call-out divs (warning/note/tip/version/production) -> styled boxes
-- * Screenshot placeholders -> labelled frames (until real captures exist)
-- * SVG -> PNG for formats that handle SVG poorly (docx, epub/Kindle)
-- * Real screenshot substitution: if 04_Screenshots/<id>.png exists, the
--   placeholder is replaced by the image with the same caption.

local callouts = {
  warning = "Warning", note = "Note", tip = "Tip",
  version = "Version difference", production = "Lab versus production",
}
local docx_styles = {
  warning = "Warning Box", note = "Note Box", tip = "Tip Box",
  version = "Version Box", production = "Production Box",
  screenshot = "Screenshot Placeholder",
}

local shots_dir = os.getenv("BOOK_SHOTS_DIR") or ""

local function file_exists(p)
  local f = io.open(p, "r")
  if f then f:close() return true end
  return false
end

local function is_docx() return FORMAT:match("docx") end
local function is_epub() return FORMAT:match("epub") end

function Image(img)
  if (is_docx() or is_epub()) and img.src:match("%.svg$") then
    img.src = img.src:gsub("/svg/", "/png/"):gsub("%.svg$", ".png")
  end
  return img
end

function Div(el)
  local cls = el.classes[1]
  if cls == "screenshot" then
    local id = el.identifier ~= "" and el.identifier or el.attributes["id"] or ""
    local shot = shots_dir .. "/" .. id .. ".png"
    if id ~= "" and shots_dir ~= "" and file_exists(shot) then
      -- First paragraph is the caption
      local cap = el.content[1] and el.content[1].content or {}
      local im = pandoc.Image(cap, shot, "", pandoc.Attr(id))
      return pandoc.Para({im})
    end
    if is_docx() then
      el.attributes["custom-style"] = docx_styles.screenshot
      table.insert(el.content, 1, pandoc.Para({pandoc.Strong({pandoc.Str("[Screenshot to be captured: " .. id .. "]")})}))
      return el
    end
    table.insert(el.content, 1, pandoc.Para({pandoc.Span({pandoc.Str("SCREENSHOT PENDING CAPTURE · " .. id)}, pandoc.Attr("", {"shot-label"}))}))
    return el
  end
  if callouts[cls] then
    if is_docx() then
      el.attributes["custom-style"] = docx_styles[cls]
      return el
    end
    -- Add a small label line for HTML/EPUB unless the box already starts bold
    local label = pandoc.Para({pandoc.Span({pandoc.Str(callouts[cls])}, pandoc.Attr("", {"box-label"}))})
    table.insert(el.content, 1, label)
    el.classes:insert("callout")
    return el
  end
  return el
end
