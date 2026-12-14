local M = {}

function M.apply(name, mode, colors, terminal, semantic)
  vim.o.background = mode
  vim.cmd("highlight clear")
  vim.g.colors_name = name
  for i, hex in ipairs(terminal) do
    vim.g["terminal_color_" .. (i - 1)] = hex
  end

  local bg, surface, selection, muted, secondary, fg, strong, dense = unpack(colors)
  local keyword, number, constant, string_color, typ, fn, special, escape = unpack(colors, 9)
  local groups = {
    Normal = { fg = fg, bg = bg },
    NormalNC = { fg = secondary, bg = bg },
    NormalFloat = { fg = fg, bg = surface },
    FloatBorder = { fg = muted, bg = surface },
    WinSeparator = { fg = muted },
    Cursor = { fg = bg, bg = dense },
    CursorLine = { bg = surface },
    CursorLineNr = { fg = strong, bold = true },
    LineNr = { fg = muted },
    SignColumn = { bg = bg },
    Visual = { fg = fg, bg = selection },
    Search = { fg = bg, bg = constant },
    IncSearch = { fg = bg, bg = semantic.accent, bold = true },
    CurSearch = { link = "IncSearch" },
    StatusLine = { fg = bg, bg = semantic.accent },
    StatusLineNC = { fg = secondary, bg = surface },
    Pmenu = { fg = fg, bg = surface },
    PmenuSel = { fg = fg, bg = selection },
    Comment = { fg = muted, italic = true },
    Identifier = { fg = fg },
    Statement = { fg = keyword, bold = true },
    Keyword = { link = "Statement" },
    PreProc = { link = "Statement" },
    Constant = { fg = constant, bold = true },
    Boolean = { link = "Constant" },
    Number = { fg = number },
    String = { fg = string_color },
    Type = { fg = typ },
    Function = { fg = fn },
    Special = { fg = special, italic = true },
    SpecialChar = { fg = escape },
    ["@string.escape"] = { link = "SpecialChar" },
    Underlined = { fg = semantic.link, underline = true },
    ErrorMsg = { fg = semantic.error, bold = true },
    WarningMsg = { fg = semantic.warning },
    MoreMsg = { fg = semantic.success },
    DiagnosticError = { fg = semantic.error },
    DiagnosticWarn = { fg = semantic.warning },
    DiagnosticInfo = { fg = semantic.information },
    DiagnosticHint = { fg = semantic.hint },
    DiffAdd = { fg = semantic.added, bg = surface },
    DiffChange = { fg = semantic.modified, bg = surface },
    DiffDelete = { fg = semantic.removed, bg = surface },
    DiffText = { fg = bg, bg = semantic.modified, bold = true },
  }
  for group, style in pairs(groups) do
    vim.api.nvim_set_hl(0, group, style)
  end
end

return M
