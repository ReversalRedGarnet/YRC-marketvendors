<#
.SYNOPSIS
  Checks that every piece of tape shows against what it is stuck to, in both themes.

.DESCRIPTION
  Tape is only ever beige, brown, deep brown or cream. Each place tape is stuck is listed once, in
  the "tape on each surface" block of css/style.css: an "@tape" comment naming the surfaces under
  the tape, then --ta and --tb (its two shades) for the night theme and, where they differ, the light one.

  For every place, surface, shade and theme this prints the contrast ratio of the tape as it is
  drawn (the shade at its opacity, mixed onto the surface) against that surface, using the WCAG
  relative-luminance formula, and PASS when it is at least -Min (1.8:1). The shades a place uses
  are marked with *. It fails when:
    - a shade in use is under -Min on any surface under it,
    - a place uses deep brown where brown passes (brown comes first, so the site keeps its colour),
    - a page or script picks a tape shade itself, or style.css sets one outside the block.
  A place with no passing shade must use --tape-off (the tape stays, undrawn); it is listed at the end.

  It also checks scripts/share-card.html: its tapes are the site's brown, or deep brown where brown
  fails, drawn only where one passes, against each story's tint in js/stories.js.

  Reads files only; changes nothing. The site needs no build step: this is a check to run by hand.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\check-tape-contrast.ps1

.NOTES
  Runs in Windows PowerShell 5.1, no installs.
  Exit codes: 0 every tape in use passes, 1 a tape in use fails or a rule is broken, 2 a file could not be read.
#>
[CmdletBinding()]
param(
  [double]$Min = 1.8
)

Set-StrictMode -Version 2
$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent $PSScriptRoot
function Read-Text($rel) {
  $p = Join-Path $repo $rel
  try { return [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }
  catch { Write-Host "Can't read $rel" -ForegroundColor Red; exit 2 }
}
$css = Read-Text 'css\style.css'
$errors = New-Object System.Collections.Generic.List[string]
$notes = New-Object System.Collections.Generic.List[string]
$off = New-Object System.Collections.Generic.List[string]

# the shade set, in the table's order; brown comes before deep brown wherever both pass
$shadeNames = 'beige', 'brown', 'brown-deep', 'cream'
$shadeAlt = ($shadeNames | Sort-Object Length -Descending) -join '|'   # longest first, so brown-deep isn't read as brown

# ---------- colour ----------
function ConvertTo-Rgba([string]$v) {
  $v = $v.Trim()
  if ($v -match '^#([0-9A-Fa-f]{6})$') {
    $h = $Matches[1]
    return @([Convert]::ToInt32($h.Substring(0, 2), 16), [Convert]::ToInt32($h.Substring(2, 2), 16), [Convert]::ToInt32($h.Substring(4, 2), 16), 1.0)
  }
  if ($v -match '^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$') {
    $a = 1.0; if ($Matches[4]) { $a = [double]$Matches[4] }
    return @([int]$Matches[1], [int]$Matches[2], [int]$Matches[3], $a)
  }
  if ($v -eq 'transparent') { return $null }
  throw "not a colour: $v"
}
function Get-Channel([double]$c) { $c = $c / 255; if ($c -le 0.04045) { $c / 12.92 } else { [math]::Pow(($c + 0.055) / 1.055, 2.4) } }
function Get-Lum($c) { 0.2126 * (Get-Channel $c[0]) + 0.7152 * (Get-Channel $c[1]) + 0.0722 * (Get-Channel $c[2]) }
# the tape as drawn (its colour at its opacity over the surface) against the surface
function Get-TapeRatio($tape, $surface) {
  $a = $tape[3]
  $drawn = @(0, 1, 2 | ForEach-Object { $a * $tape[$_] + (1 - $a) * $surface[$_] })
  $x = Get-Lum $drawn; $y = Get-Lum $surface
  ([math]::Max($x, $y) + 0.05) / ([math]::Min($x, $y) + 0.05)
}
function Format-Hex($c) { '#{0:X2}{1:X2}{2:X2}' -f [int]$c[0], [int]$c[1], [int]$c[2] }

# ---------- the two themes' variables ----------
function Get-Vars([string]$body) {
  $h = @{}
  foreach ($m in [regex]::Matches($body, '--([\w-]+)\s*:\s*([^;]+);')) { $h[$m.Groups[1].Value] = $m.Groups[2].Value.Trim() }
  $h
}
$night = [regex]::Match($css, '(?m)^:root,\s*\[data-theme="night"\]\s*\{([^}]*)\}')
$light = [regex]::Match($css, '(?m)^\[data-theme="light"\]\s*\{([^}]*)\}')
if (-not $night.Success -or -not $light.Success) { Write-Host 'Theme blocks not found at the top of style.css' -ForegroundColor Red; exit 2 }
$vars = @{ night = (Get-Vars $night.Groups[1].Value); light = @{} }
foreach ($k in $vars.night.Keys) { $vars.light[$k] = $vars.night[$k] }   # light inherits what it doesn't set
$lv = Get-Vars $light.Groups[1].Value
foreach ($k in $lv.Keys) { $vars.light[$k] = $lv[$k] }

$shades = @{}
foreach ($mode in 'night', 'light') {
  $shades[$mode] = @{}
  foreach ($s in $shadeNames) {
    if (-not $vars[$mode].ContainsKey("tape-$s")) { $errors.Add("--tape-$s is not set in the $mode theme"); continue }
    $shades[$mode][$s] = ConvertTo-Rgba $vars[$mode]["tape-$s"]
  }
}
if ($errors.Count) { $errors | ForEach-Object { Write-Host $_ -ForegroundColor Red }; exit 1 }

function Resolve-Surface([string]$token, [string]$mode) {
  if ($token -match '^#[0-9A-Fa-f]{6}$') { return ConvertTo-Rgba $token }
  if ($token -match '^--([\w-]+)$') {
    $n = $Matches[1]
    if ($vars[$mode].ContainsKey($n)) { return ConvertTo-Rgba $vars[$mode][$n] }
  }
  throw "unknown surface '$token' (use a theme variable or #RRGGBB)"
}

# ---------- the table ----------
$rowFmt = '{0,-46} {1,-5} {2,-12} {3,-12} {4,-12} {5,-12} {6,-12} {7}'
function Write-Head($last) {
  Write-Output ($rowFmt -f 'Place', 'Mode', 'Surface', 'beige', 'brown', 'deep brown', 'cream', $last)
  Write-Output ($rowFmt -f ('-' * 46), '-----', ('-' * 12), ('-' * 12), ('-' * 12), ('-' * 12), ('-' * 12), ('-' * 16))
}
# one row per surface; returns which shades pass on all the surfaces
function Write-Place([string]$name, [string]$mode, $surfaces, $shadeSet, $used, [string]$uses) {
  $passAll = @{}; foreach ($s in $shadeNames) { $passAll[$s] = $true }
  $first = $true
  foreach ($sf in $surfaces) {
    $cells = foreach ($s in $shadeNames) {
      $r = Get-TapeRatio $shadeSet[$s] $sf.Colour
      $ok = $r -ge $Min
      if (-not $ok) { $passAll[$s] = $false }
      $mark = ''; if ($used -contains $s) { $mark = '*' }
      if ($mark -and -not $ok) { $errors.Add(("{0}, {1}: {2} tape is in use but is only {3:0.00}:1 on {4} ({5})" -f $name, $mode, $s, $r, $sf.Token, (Format-Hex $sf.Colour))) }
      ('{0:0.00} {1}{2}' -f $r, $(if ($ok) { 'PASS' } else { 'FAIL' }), $mark)
    }
    $n = ''; $m = ''; $u = ''
    if ($first) { $n = $name; $m = $mode; $u = $uses }
    Write-Output ($rowFmt -f $n, $m, $sf.Token, $cells[0], $cells[1], $cells[2], $cells[3], $u)
    $first = $false
  }
  $script:lastPass = $passAll
}

# ---------- the lookup block ----------
$start = $css.IndexOf('/* ---------- tape on each surface ----------')
$end = $css.IndexOf('/* ---------- end of tape on each surface ---------- */')
if ($start -lt 0 -or $end -lt $start) { Write-Host 'The "tape on each surface" block (with its end marker) is missing from style.css' -ForegroundColor Red; exit 1 }
$block = $css.Substring($start, $end - $start)
$outside = $css.Substring(0, $start) + $css.Substring($end)

$places = @()
foreach ($m in [regex]::Matches($block, '/\*\s*@tape\s+([^:]+):\s*([^*]+?)\s*\*/([^/]*)')) {
  $place = [pscustomobject]@{ Name = $m.Groups[1].Value.Trim(); Surfaces = @($m.Groups[2].Value -split '\s+' | Where-Object { $_ }); Use = @{ night = $null; light = $null } }
  foreach ($r in [regex]::Matches($m.Groups[3].Value, '([^{}]+)\{([^}]*)\}')) {
    $sel = $r.Groups[1].Value.Trim(); $decl = $r.Groups[2].Value
    $use = @{}
    foreach ($slot in 'ta', 'tb') {
      $d = [regex]::Match($decl, "--$slot\s*:\s*var\(--tape-($shadeAlt|off)\)\s*;")
      if (-not $d.Success) { $errors.Add("@tape $($place.Name): '$sel' must set --$slot to var(--tape-NAME), NAME one of $($shadeNames -join ', ') or off") }
      else { $use[$slot] = $d.Groups[1].Value }
    }
    if ($sel.StartsWith('[data-theme="light"]')) { $place.Use.light = $use } else { $place.Use.night = $use }
  }
  if (-not $place.Use.night) { $errors.Add("@tape $($place.Name): no rule after it"); continue }
  if (-not $place.Use.light) { $place.Use.light = $place.Use.night }
  $places += $place
}
if (-not $places.Count) { $errors.Add('No @tape places found in the "tape on each surface" block') }

Write-Output ''
Write-Output "Tape contrast: each shade as drawn (with its opacity) against each surface; PASS is at least ${Min}:1. * = in use."
Write-Output ''
Write-Head 'Uses'
foreach ($p in $places) {
  foreach ($mode in 'night', 'light') {
    $use = $p.Use[$mode]
    if (-not $use.ContainsKey('ta') -or -not $use.ContainsKey('tb')) { continue }
    $used = @($use.ta, $use.tb | Where-Object { $_ -ne 'off' } | Select-Object -Unique)
    $surfaces = @()
    foreach ($tok in $p.Surfaces) {
      try { $surfaces += [pscustomobject]@{ Token = $tok; Colour = (Resolve-Surface $tok $mode) } }
      catch { $errors.Add("@tape $($p.Name): $($_.Exception.Message)") }
    }
    Write-Place $p.Name $mode $surfaces $shades[$mode] $used "a=$($use.ta) b=$($use.tb)"
    $passing = @($shadeNames | Where-Object { $script:lastPass[$_] })
    if ($used -contains 'brown-deep' -and $script:lastPass['brown']) {
      $errors.Add("$($p.Name), $mode`: uses deep brown, but brown passes there; use brown")
    }
    if ($use.ta -eq 'off' -or $use.tb -eq 'off') {
      if ($passing.Count) { $notes.Add("$($p.Name), $mode`: tape is off, but $($passing -join ', ') would pass") }
      else { $off.Add("$($p.Name), $mode") }
    }
  }
}

# ---------- the share card ----------
$card = Read-Text 'scripts\share-card.html'
$stories = Read-Text 'js\stories.js'
$cm = [regex]::Match($card, 'var TAPES = \["(#[0-9A-Fa-f]{6})", "(#[0-9A-Fa-f]{6})"\], TAPE_ALPHA = ([\d.]+), TAPE_MIN = ([\d.]+), FRAME = "(#[0-9A-Fa-f]{6})", GROUND = "(#[0-9A-Fa-f]{6})"')
if (-not $cm.Success) { $errors.Add('share-card.html: the TAPES, TAPE_ALPHA, TAPE_MIN, FRAME and GROUND line is missing or changed shape') }
else {
  $alpha = [double]$cm.Groups[3].Value
  $cardShades = @{}
  foreach ($s in $shadeNames) { $cardShades[$s] = $shades.light[$s] }
  foreach ($pair in @(@('brown', 1), @('brown-deep', 2))) {
    $c = ConvertTo-Rgba $cm.Groups[$pair[1]].Value; $c[3] = $alpha
    $want = $shades.light[$pair[0]]
    if ((Format-Hex $c) -ne (Format-Hex $want) -or [math]::Abs($c[3] - $want[3]) -gt 0.001) {
      $errors.Add("share-card.html: TAPES[$($pair[1] - 1)] $($cm.Groups[$pair[1]].Value) at $alpha is not style.css's --tape-$($pair[0]) ($(Format-Hex $want) at $($want[3]))")
    }
    $cardShades[$pair[0]] = $c
  }
  if ([double]$cm.Groups[4].Value -ne $Min) { $errors.Add("share-card.html: TAPE_MIN is $($cm.Groups[4].Value), not $Min") }
  if ($cm.Groups[6].Value -ne (Format-Hex (ConvertTo-Rgba $vars.light.bg))) { $errors.Add("share-card.html: GROUND $($cm.Groups[6].Value) is not the light theme's --bg $($vars.light.bg)") }

  Write-Output ''
  Write-Output "Share card (light ground $($cm.Groups[6].Value)): brown tape, or deep brown where brown fails, drawn only where one passes."
  Write-Output ''
  Write-Head 'Draws'
  $rows = @(@{ Name = 'share card polaroid'; Surf = @($cm.Groups[5].Value, $cm.Groups[6].Value) })
  foreach ($t in [regex]::Matches($stories, 'id:\s*"([^"]+)"[^\n]*?tint:\s*"(#[0-9A-Fa-f]{6})"')) {
    $rows += @{ Name = "share card sheet, $($t.Groups[1].Value)"; Surf = @($t.Groups[2].Value, $cm.Groups[6].Value) }
  }
  foreach ($row in $rows) {
    $surfaces = @($row.Surf | ForEach-Object { [pscustomobject]@{ Token = $_; Colour = (ConvertTo-Rgba $_) } })
    # first pass to learn which the card would draw, then print with it marked (the card's own rule: brown, else deep brown)
    $pass = @{}
    foreach ($s in 'brown', 'brown-deep') { $pass[$s] = @($surfaces | Where-Object { (Get-TapeRatio $cardShades[$s] $_.Colour) -lt $Min }).Count -eq 0 }
    $draws = 'off'; if ($pass['brown']) { $draws = 'brown' } elseif ($pass['brown-deep']) { $draws = 'brown-deep' }
    $used = @(); if ($draws -ne 'off') { $used = @($draws) }
    Write-Place $row.Name 'light' $surfaces $cardShades $used $draws
    if ($draws -eq 'off') { $off.Add("$($row.Name) (the card leaves that tape off)") }
  }
}

# ---------- nothing picks a shade outside the lookup ----------
foreach ($m in [regex]::Matches($outside, "var\(--tape-($shadeAlt|off)\)|--t[ab]\s*:")) {
  $errors.Add("style.css: '$($m.Value)' outside the ""tape on each surface"" block (tape takes its shade only from there)")
}
$files = @(Get-ChildItem -Path $repo -Filter *.html -File) + @(Get-ChildItem -Path (Join-Path $repo 'js') -Filter *.js -File)
foreach ($f in $files) {
  $n = 0
  foreach ($line in [IO.File]::ReadAllLines($f.FullName, [Text.Encoding]::UTF8)) {
    $n++
    if ($line -match '\bt-(beige|brown|brown-deep|cream|mint|peach|pink|lilac)\b' -or $line -match '--tape-' -or $line -match 'class="tape[^>]*background') {
      $errors.Add("$($f.Name):$n picks a tape shade itself; give it .t-b at most and set the shade in style.css")
    }
  }
}

# ---------- summary ----------
Write-Output ''
if ($off.Count) {
  Write-Output 'No shade passes here, so the tape is left off:'
  $off | ForEach-Object { Write-Output "  $_" }
  Write-Output ''
}
if ($notes.Count) {
  Write-Output 'Notes:'
  $notes | ForEach-Object { Write-Output "  $_" }
  Write-Output ''
}
if ($errors.Count) {
  Write-Host "FAIL: $($errors.Count) problem(s)" -ForegroundColor Red
  $errors | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }
  exit 1
}
Write-Host "OK: every tape in use shows against its surface (at least ${Min}:1)." -ForegroundColor Green
exit 0
