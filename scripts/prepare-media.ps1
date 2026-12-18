<#
.SYNOPSIS
  Cleans and compresses vendor photos and audio clips for Stori blong Kaikai.

.DESCRIPTION
  Reads ORIGINALS from a folder outside this repo. It never changes, moves or deletes them.
  Each file is cleaned in a temp folder, checked, and only copied into media/ if the check passes:
    photos -> media/photos/<id>.jpg     audio -> media/audio/<id>.mp3
  The story id is the input's base name, lowercased, spaces removed:
    "Rose K.jpg" -> rosek.jpg    "Rose-EN.wav" -> rose-en.mp3
  Only files directly in the input folder are read (not subfolders).

  Photos: turned upright from the EXIF orientation, long side at most 1200 px, JPEG quality 80
          (stepped down to 60 if needed to get under 300 KB), every metadata block removed.
  Audio:  MP3, mono, 80 kbps, 44.1 kHz, no tags, cover art, chapters or encoder header.
          Clips over 60 seconds get a warning. They are not cut.

  Default is a DRY RUN that only prints what would happen. Add -Apply to do it.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\prepare-media.ps1 -InputFolder "D:\Market originals"
  Dry run: lists what would be written.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\prepare-media.ps1 -InputFolder "D:\Market originals" -Apply
  Does it. Add -Force to overwrite files already in media/.

.NOTES
  Needs: Windows (System.Drawing) for photos. ffmpeg + ffprobe for audio and for HEIC/HEIF/WebP/AVIF
  photos: winget install --id Gyan.FFmpeg -e
  Optional second check with exiftool: winget install --id OliverBetz.ExifTool -e
  Exit codes: 0 all good, 1 a file failed or could not be processed, 2 refused to start.
  -TestLeak is for testing the checks only: it deliberately keeps the metadata, so every file
  should FAIL. Nothing is ever written to media/ in that mode.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$InputFolder,
  [switch]$Apply,
  [switch]$Force,
  [switch]$TestLeak
)

Set-StrictMode -Version 2
$ErrorActionPreference = 'Stop'

# ---------- rules (media/photos/README.md, media/audio/README.md) ----------
$MaxLongSide   = 1200
$JpegQualities = @(80, 75, 70, 65, 60)
$PhotoMaxBytes = 300KB
$AudioBitrate  = '80k'
$AudioRate     = 44100
$MaxClipSec    = 60

$GdiPhotoExt = @('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.bmp', '.gif')
$FfPhotoExt  = @('.heic', '.heif', '.webp', '.avif')
$AudioExt    = @('.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg', '.oga', '.opus', '.aif', '.aiff', '.wma')
$VideoExt    = @('.mp4', '.mov', '.avi', '.mkv', '.3gp', '.wmv')

# EXIF orientation -> the turn that makes the picture upright
$RotateMap = @{ 2 = 'RotateNoneFlipX'; 3 = 'Rotate180FlipNone'; 4 = 'Rotate180FlipX'; 5 = 'Rotate90FlipX';
                6 = 'Rotate90FlipNone'; 7 = 'Rotate270FlipX'; 8 = 'Rotate270FlipNone' }

$RepoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$PhotoDir = Join-Path $RepoRoot 'media\photos'
$AudioDir = Join-Path $RepoRoot 'media\audio'
$Latin1   = [Text.Encoding]::GetEncoding(28591)   # one char per byte, for byte searches

# ---------- helpers ----------
function Write-Line([string]$Text, [string]$Color = 'Gray') { Write-Host $Text -ForegroundColor $Color }

function Format-Size([long]$Bytes) {
  $ci = [Globalization.CultureInfo]::InvariantCulture
  if ($Bytes -ge 1MB) { return ($Bytes / 1MB).ToString('0.0', $ci) + ' MB' }
  if ($Bytes -ge 1KB) { return ($Bytes / 1KB).ToString('0', $ci) + ' KB' }
  return "$Bytes B"
}

function Format-Time([double]$Sec) {
  $s = [int][Math]::Round($Sec)
  return ('{0}:{1:00}' -f [int][Math]::Floor($s / 60), ($s % 60))
}

function Get-Prop($Obj, [string]$Name) {
  if ($null -eq $Obj) { return $null }
  $p = $Obj.PSObject.Properties[$Name]
  if ($p) { return $p.Value }
  return $null
}

function Test-IsUnder([string]$Child, [string]$Parent) {
  $c = $Child.TrimEnd('\', '/') + '\'
  $p = $Parent.TrimEnd('\', '/') + '\'
  return $c.StartsWith($p, [StringComparison]::OrdinalIgnoreCase)
}

function Find-Tool([string]$Name) {
  $c = Get-Command $Name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { return $c.Path }
  return $null
}

# Quote arguments the way Windows programs split them (works in PowerShell 5.1 and 7, paths with spaces)
function ConvertTo-ArgLine([string[]]$List) {
  $parts = foreach ($a in $List) {
    if ($a -ne '' -and $a -notmatch '[\s"]') { $a; continue }
    $s = '"'; $bs = 0
    foreach ($ch in $a.ToCharArray()) {
      if ($ch -eq '\') { $bs++; continue }
      if ($ch -eq '"') { $s += ('\' * ($bs * 2 + 1)) + '"'; $bs = 0; continue }
      $s += ('\' * $bs) + $ch; $bs = 0
    }
    $s + ('\' * ($bs * 2)) + '"'
  }
  return ($parts -join ' ')
}

function Invoke-Tool([string]$Exe, [string[]]$ArgList) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $Exe
  $psi.Arguments = ConvertTo-ArgLine $ArgList
  $psi.UseShellExecute = $false
  $psi.CreateNoWindow = $true
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $psi.StandardOutputEncoding = [Text.Encoding]::UTF8
  $psi.StandardErrorEncoding = [Text.Encoding]::UTF8
  $p = [Diagnostics.Process]::Start($psi)
  $errTask = $p.StandardError.ReadToEndAsync()
  $out = $p.StandardOutput.ReadToEnd()
  $p.WaitForExit()
  $err = $errTask.Result.Trim()
  $last = @($err -split "`r?`n" | Where-Object { $_.Trim() })
  $lastLine = ''
  if ($last.Count -gt 0) { $lastLine = $last[-1].Trim() }
  return [pscustomobject]@{ Code = $p.ExitCode; Out = $out; Err = $err; LastErr = $lastLine }
}

function Get-Probe([string]$Path) {
  $r = Invoke-Tool $script:Ffprobe @('-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', '-show_chapters', $Path)
  if ($r.Code -ne 0) { throw "ffprobe could not read it: $($r.LastErr)" }
  return ($r.Out | ConvertFrom-Json)
}

function Get-Duration($Probe) {
  $d = Get-Prop (Get-Prop $Probe 'format') 'duration'
  if ($null -eq $d) { return $null }
  return [double]::Parse([string]$d, [Globalization.CultureInfo]::InvariantCulture)
}

# ---------- JPEG structure ----------
# Header segments up to the start of scan: marker, offset, total length, identifier text
function Get-JpegSegments([byte[]]$B) {
  $list = New-Object Collections.Generic.List[object]
  $i = 2
  while ($i + 4 -le $B.Length) {
    if ($B[$i] -ne 0xFF) { break }
    $m = $B[$i + 1]
    if ($m -eq 0xFF) { $i++; continue }
    if ($m -eq 0xD8 -or $m -eq 0x01 -or ($m -ge 0xD0 -and $m -le 0xD7)) { $i += 2; continue }
    $len = $B[$i + 2] * 256 + $B[$i + 3]
    $idLen = [Math]::Min([Math]::Max($len - 2, 0), 32)
    $idLen = [Math]::Min($idLen, $B.Length - ($i + 4))
    $id = $Latin1.GetString($B, $i + 4, [Math]::Max($idLen, 0))
    $list.Add([pscustomobject]@{ Marker = $m; Offset = $i; Length = $len + 2; Id = $id })
    if ($m -eq 0xDA) { break }
    $i += 2 + $len
  }
  return , $list
}

function Get-SegmentName($Seg) {
  $m = $Seg.Marker; $id = $Seg.Id
  if ($m -eq 0xE1 -and $id.StartsWith("Exif")) { return 'EXIF block (GPS, camera, dates)' }
  if ($m -eq 0xE1 -and $id.StartsWith('http://ns.adobe.com/')) { return 'XMP block' }
  if ($m -eq 0xE2 -and $id.StartsWith('ICC_PROFILE')) { return 'ICC colour profile' }
  if ($m -eq 0xE2 -and $id.StartsWith('MPF')) { return 'MPF block (extra images)' }
  if ($m -eq 0xED) { return 'IPTC/Photoshop block' }
  if ($m -eq 0xE0 -and $id.StartsWith('JFXX')) { return 'JFIF thumbnail' }
  if ($m -eq 0xFE) { return 'comment (COM) segment' }
  $clean = ($id -replace '[^\x20-\x7E]', '').Trim()
  return ('APP{0} segment "{1}"' -f ($m - 0xE0), $clean)
}

# ---------- verification ----------
function Test-ExiftoolClean([string]$Path, [string[]]$AllowedGroups) {
  $problems = @()
  if (-not $script:Exiftool) { return $problems }
  $r = Invoke-Tool $script:Exiftool @('-j', '-G1', '-a', '-s', $Path)
  if ($r.Code -ne 0) { return @("exiftool could not read it: $($r.LastErr)") }
  $data = ($r.Out | ConvertFrom-Json)
  foreach ($p in @($data)[0].PSObject.Properties) {
    if ($p.Name -eq 'SourceFile') { continue }
    $group = $p.Name.Split(':')[0]
    $tag = $p.Name.Split(':')[-1]
    if ($AllowedGroups -notcontains $group -or $tag -like 'GPS*') { $problems += "exiftool found $($p.Name)" }
  }
  return $problems
}

function Test-CleanPhoto([string]$Path) {
  $problems = @()
  $b = [IO.File]::ReadAllBytes($Path)
  if ($b.Length -lt 4 -or $b[0] -ne 0xFF -or $b[1] -ne 0xD8) { return @('not a JPEG file') }
  foreach ($seg in (Get-JpegSegments $b)) {
    $m = $seg.Marker
    if (($m -ge 0xE0 -and $m -le 0xEF) -or $m -eq 0xFE) {
      if (-not ($m -eq 0xE0 -and $seg.Id.StartsWith("JFIF"))) { $problems += Get-SegmentName $seg }
    }
  }
  $text = $Latin1.GetString($b)
  if ($text.IndexOf("Exif`0`0", [StringComparison]::Ordinal) -ge 0) { $problems += 'Exif marker found in the file bytes' }
  if ($text.IndexOf('http://ns.adobe.com/', [StringComparison]::Ordinal) -ge 0) { $problems += 'XMP marker found in the file bytes' }
  if ($text.IndexOf('Photoshop 3.0', [StringComparison]::Ordinal) -ge 0) { $problems += 'IPTC marker found in the file bytes' }
  if ($text.IndexOf("$([char]0xFF)$([char]0xD8)$([char]0xFF)", 2, [StringComparison]::Ordinal) -ge 0) { $problems += 'a second image (thumbnail) is embedded' }
  if ($b[$b.Length - 2] -ne 0xFF -or $b[$b.Length - 1] -ne 0xD9) { $problems += 'extra data after the end of the image' }
  try {
    $img = [Drawing.Image]::FromFile($Path)
    try { if ([Math]::Max($img.Width, $img.Height) -gt $MaxLongSide) { $problems += "larger than $MaxLongSide px" } }
    finally { $img.Dispose() }
  } catch { $problems += 'cannot be opened as an image' }
  $problems += Test-ExiftoolClean $Path @('ExifTool', 'System', 'File', 'JFIF', 'Composite')
  return $problems
}

function Test-CleanAudio([string]$Path) {
  $problems = @()
  try { $pr = Get-Probe $Path } catch { return @($_.Exception.Message) }
  $fmt = Get-Prop $pr 'format'
  if ((Get-Prop $fmt 'format_name') -ne 'mp3') { $problems += 'not an MP3 file' }
  $ftags = Get-Prop $fmt 'tags'
  if ($ftags) { foreach ($t in $ftags.PSObject.Properties) { $problems += "tag '$($t.Name)' = '$($t.Value)'" } }
  foreach ($s in @(Get-Prop $pr 'streams')) {
    if ($null -eq $s) { continue }
    $type = Get-Prop $s 'codec_type'
    if ($type -ne 'audio') { $problems += "extra $type stream (cover art)" }
    elseif ((Get-Prop $s 'channels') -ne 1) { $problems += 'not mono' }
    $stags = Get-Prop $s 'tags'
    if ($stags) { foreach ($t in $stags.PSObject.Properties) { $problems += "stream tag '$($t.Name)' = '$($t.Value)'" } }
  }
  if (@(Get-Prop $pr 'chapters' | Where-Object { $_ }).Count -gt 0) { $problems += 'chapters' }
  $b = [IO.File]::ReadAllBytes($Path)
  $text = $Latin1.GetString($b)
  if ($text.StartsWith('ID3')) { $problems += 'ID3v2 tag block at the start' }
  if ($b.Length -ge 128 -and $Latin1.GetString($b, $b.Length - 128, 3) -eq 'TAG') { $problems += 'ID3v1 tag at the end' }
  foreach ($mark in @('APETAGEX', 'Lavf', 'Lavc')) {
    if ($text.IndexOf($mark, [StringComparison]::Ordinal) -ge 0) { $problems += "'$mark' found in the file bytes" }
  }
  # the Xing/Info header (with the LAME encoder string) sits in the first frame only
  $head = $text.Substring(0, [Math]::Min(1200, $text.Length))
  if ($head.Contains('Xing') -or $head.Contains('Info')) { $problems += 'Xing/Info encoder header in the first frame' }
  $problems += Test-ExiftoolClean $Path @('ExifTool', 'System', 'File', 'MPEG', 'Composite')
  return $problems
}

# ---------- converting ----------
function Get-Orientation($Img) {
  if ($Img.PropertyIdList -contains 0x0112) {
    $v = [int][BitConverter]::ToUInt16($Img.GetPropertyItem(0x0112).Value, 0)
    if ($v -ge 1 -and $v -le 8) { return $v }
  }
  return 1
}

function Get-PhotoPlan([string]$Path) {
  $fs = [IO.File]::Open($Path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
  try {
    $img = [Drawing.Image]::FromStream($fs, $false, $false)
    try {
      $o = Get-Orientation $img
      $w = $img.Width; $h = $img.Height
      if ($o -ge 5) { $t = $w; $w = $h; $h = $t }
      return [pscustomobject]@{ Orientation = $o; W = $w; H = $h }
    } finally { $img.Dispose() }
  } finally { $fs.Dispose() }
}

function Get-TargetSize([int]$W, [int]$H) {
  $long = [Math]::Max($W, $H)
  $scale = 1.0
  if ($long -gt $MaxLongSide) { $scale = $MaxLongSide / $long }
  return @([Math]::Max(1, [int][Math]::Round($W * $scale)), [Math]::Max(1, [int][Math]::Round($H * $scale)))
}

function Convert-Photo($Item, [string]$WorkDir) {
  $notes = @(); $warn = @()
  $decodePath = $Item.File.FullName
  if ($Item.Kind -eq 'ffphoto') {
    $decodePath = Join-Path $WorkDir ($Item.Id + '-decoded.png')
    $r = Invoke-Tool $script:Ffmpeg @('-hide_banner', '-nostdin', '-v', 'error', '-y', '-i', $Item.File.FullName,
                                     '-frames:v', '1', '-map_metadata', '-1', $decodePath)
    if ($r.Code -ne 0 -or -not (Test-Path -LiteralPath $decodePath)) { throw "ffmpeg could not convert it: $($r.LastErr)" }
    $notes += 'converted with ffmpeg'
    $warn += 'converted from ' + $Item.File.Extension + ': check by eye that it is upright and the whole picture'
  }
  $out = Join-Path $WorkDir ($Item.Id + '.jpg')
  $fs = [IO.File]::Open($decodePath, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
  try {
    $img = [Drawing.Image]::FromStream($fs, $false, $true)
    try {
      $o = Get-Orientation $img
      $srcW = $img.Width; $srcH = $img.Height
      if ($RotateMap.ContainsKey($o)) {
        $img.RotateFlip([Drawing.RotateFlipType]$RotateMap[$o])
        $notes += "turned upright (orientation $o)"
      }
      $sw = $img.Width; $sh = $img.Height
      $size = Get-TargetSize $sw $sh
      $w = $size[0]; $h = $size[1]
      $notes += "${srcW}x${srcH} -> ${w}x${h}"
      $bmp = New-Object Drawing.Bitmap($w, $h, [Drawing.Imaging.PixelFormat]::Format24bppRgb)
      try {
        $g = [Drawing.Graphics]::FromImage($bmp)
        try {
          $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
          $g.CompositingQuality = [Drawing.Drawing2D.CompositingQuality]::HighQuality
          $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::HighQuality
          $g.Clear([Drawing.Color]::White)
          $attr = New-Object Drawing.Imaging.ImageAttributes
          $attr.SetWrapMode([Drawing.Drawing2D.WrapMode]::TileFlipXY)
          $g.DrawImage($img, [Drawing.Rectangle]::new(0, 0, $w, $h), 0, 0, $sw, $sh, [Drawing.GraphicsUnit]::Pixel, $attr)
          $attr.Dispose()
        } finally { $g.Dispose() }
        $codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
        $used = 0
        foreach ($q in $JpegQualities) {
          $ep = New-Object Drawing.Imaging.EncoderParameters(1)
          $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality, [long]$q)
          $bmp.Save($out, $codec, $ep)
          $ep.Dispose()
          $used = $q
          if ((Get-Item -LiteralPath $out).Length -le $PhotoMaxBytes) { break }
        }
        $notes += "quality $used"
        if ((Get-Item -LiteralPath $out).Length -gt $PhotoMaxBytes) { $warn += "still over $(Format-Size $PhotoMaxBytes) at quality $used" }
      } finally { $bmp.Dispose() }
    } finally { $img.Dispose() }
  } finally { $fs.Dispose() }

  if ($TestLeak) {
    # testing only: put the original's metadata segments back, so the check must FAIL
    $src = [IO.File]::ReadAllBytes($Item.File.FullName)
    if ($src.Length -gt 2 -and $src[0] -eq 0xFF -and $src[1] -eq 0xD8) {
      $keep = New-Object IO.MemoryStream
      foreach ($seg in (Get-JpegSegments $src)) {
        if (($seg.Marker -ge 0xE1 -and $seg.Marker -le 0xEF) -or $seg.Marker -eq 0xFE) { $keep.Write($src, $seg.Offset, $seg.Length) }
      }
      $o2 = [IO.File]::ReadAllBytes($out)
      $ms = New-Object IO.MemoryStream
      $ms.Write($o2, 0, 2); $keep.WriteTo($ms); $ms.Write($o2, 2, $o2.Length - 2)
      [IO.File]::WriteAllBytes($out, $ms.ToArray())
      if ($keep.Length -gt 0) { $notes += 'TEST: original metadata put back' }
    }
    if ($notes -notcontains 'TEST: original metadata put back') { $notes += 'TEST: the original has no JPEG metadata to put back' }
  }
  return [pscustomobject]@{ Path = $out; Notes = $notes; Warnings = $warn }
}

function Convert-Audio($Item, [string]$WorkDir) {
  $out = Join-Path $WorkDir ($Item.Id + '.mp3')
  $in = $Item.File.FullName
  if ($TestLeak) {
    # testing only: keep tags and cover art, so the check must FAIL
    $ffArgs = @('-hide_banner', '-nostdin', '-v', 'error', '-y', '-i', $in, '-map', '0', '-c:v', 'copy',
                '-ac', '1', '-ar', "$AudioRate", '-c:a', 'libmp3lame', '-b:a', $AudioBitrate, '-id3v2_version', '3', $out)
  } else {
    $ffArgs = @('-hide_banner', '-nostdin', '-v', 'error', '-y', '-i', $in,
                '-map', '0:a:0', '-vn', '-sn', '-dn', '-map_metadata', '-1', '-map_chapters', '-1',
                '-ac', '1', '-ar', "$AudioRate", '-c:a', 'libmp3lame', '-b:a', $AudioBitrate,
                '-fflags', '+bitexact', '-flags:a', '+bitexact',
                '-id3v2_version', '0', '-write_id3v1', '0', '-write_xing', '0', $out)
  }
  $r = Invoke-Tool $script:Ffmpeg $ffArgs
  if ($r.Code -ne 0 -or -not (Test-Path -LiteralPath $out)) { throw "ffmpeg could not convert it: $($r.LastErr)" }
  $notes = @("mono MP3 $AudioBitrate")
  if ($TestLeak) { $notes += 'TEST: tags and cover art kept' }
  return [pscustomobject]@{ Path = $out; Notes = $notes; Warnings = @() }
}

# ---------- start ----------
$mode = 'DRY RUN (nothing is written; add -Apply to do it)'
if ($Apply) { $mode = 'APPLY' }
if ($TestLeak) { $mode += ' + TEST LEAK (checks should FAIL; nothing goes into media/)' }
Write-Line "prepare-media: $mode" 'Cyan'

if (-not (Test-Path -LiteralPath $InputFolder -PathType Container)) {
  Write-Line "Input folder not found: $InputFolder" 'Red'; exit 2
}
$inDir = (Resolve-Path -LiteralPath $InputFolder).ProviderPath
if (Test-IsUnder $inDir $RepoRoot) {
  Write-Line "Refusing to run: the input folder is inside the repo ($RepoRoot)." 'Red'
  Write-Line 'Originals must never sit in a repo folder. Move them outside the repo and run again.' 'Red'
  exit 2
}
# also refuse any folder that is inside a git repo (catches short 8.3 names and other copies of the site)
$d = New-Object IO.DirectoryInfo($inDir)
while ($d) {
  if (Test-Path -LiteralPath (Join-Path $d.FullName '.git')) {
    Write-Line "Refusing to run: the input folder is inside a git repo ($($d.FullName))." 'Red'
    Write-Line 'Originals must never sit in a repo folder. Move them outside it and run again.' 'Red'
    exit 2
  }
  $d = $d.Parent
}
Write-Line "Originals: $inDir"
Write-Line "Output:    $PhotoDir"
Write-Line "           $AudioDir"

# ---------- list and name the inputs ----------
$items = @(); $ignored = @(); $errors = @()
foreach ($f in (Get-ChildItem -LiteralPath $inDir -File | Sort-Object Name)) {
  $ext = $f.Extension.ToLowerInvariant()
  $kind = $null
  if ($GdiPhotoExt -contains $ext) { $kind = 'photo' }
  elseif ($FfPhotoExt -contains $ext) { $kind = 'ffphoto' }
  elseif ($AudioExt -contains $ext) { $kind = 'audio' }
  if (-not $kind) {
    $why = 'not a photo or audio file'
    if ($VideoExt -contains $ext) { $why = 'video files are not handled' }
    $ignored += "$($f.Name) ($why)"; continue
  }
  $id = ([IO.Path]::GetFileNameWithoutExtension($f.Name).ToLowerInvariant() -replace '\s', '')
  if ($id -cnotmatch '^[a-z0-9][a-z0-9-]*$') {
    $errors += "$($f.Name): the name gives the id '$id'. Use only a-z, 0-9 and '-' (e.g. rose.jpg, rose-en.wav)."
    continue
  }
  if ($kind -eq 'audio') { $outPath = Join-Path $AudioDir "$id.mp3"; $rel = "media\audio\$id.mp3" }
  else { $outPath = Join-Path $PhotoDir "$id.jpg"; $rel = "media\photos\$id.jpg" }
  $items += [pscustomobject]@{ File = $f; Kind = $kind; Id = $id; Out = $outPath; Rel = $rel
                               Before = $f.Length; Stamp = $f.LastWriteTimeUtc }
}

$clash = @($items | Group-Object { $_.Rel } | Where-Object { $_.Count -gt 1 })
if ($clash.Count -gt 0) {
  Write-Line 'Stopped: two or more inputs would give the same output file:' 'Red'
  foreach ($c in $clash) { Write-Line ("  {0} <- {1}" -f $c.Name, (($c.Group | ForEach-Object { $_.File.Name }) -join ', ')) 'Red' }
  Write-Line 'Rename or remove one of them and run again. Nothing was written.' 'Red'
  exit 2
}

# ---------- tools ----------
$Ffmpeg = Find-Tool 'ffmpeg'; $Ffprobe = Find-Tool 'ffprobe'; $Exiftool = Find-Tool 'exiftool'
$needFf = @($items | Where-Object { $_.Kind -ne 'photo' }).Count -gt 0
if ($needFf -and (-not $Ffmpeg -or -not $Ffprobe)) {
  Write-Line 'Stopped: ffmpeg and ffprobe are needed for audio and HEIC/WebP photos, and were not found.' 'Red'
  Write-Line 'Install them in PowerShell with:   winget install --id Gyan.FFmpeg -e' 'Yellow'
  Write-Line 'then close and reopen PowerShell so it finds them, and run this again.' 'Yellow'
  exit 2
}
try { Add-Type -AssemblyName System.Drawing } catch {
  Write-Line 'Stopped: System.Drawing is not available. This script needs Windows.' 'Red'; exit 2
}
$checks = 'file bytes'
if ($needFf) { $checks += ' + ffprobe' }
if ($Exiftool) { $checks += ' + exiftool' }
Write-Line "Tools:     ffmpeg $(if ($Ffmpeg) { 'yes' } else { 'no' }), exiftool $(if ($Exiftool) { 'yes' } else { 'no' }); checks use $checks"
if ($items.Count -eq 0) { Write-Line 'No photos or audio found in the input folder.' 'Yellow' }

# ---------- work ----------
$results = @(); $warnings = @()
$work = Join-Path ([IO.Path]::GetTempPath()) ('prepare-media-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
try {
  foreach ($it in $items) {
    Write-Line ''
    Write-Line ("[{0}] {1} ({2}) -> {3}" -f $(if ($it.Kind -eq 'audio') { 'audio' } else { 'photo' }), $it.File.Name, (Format-Size $it.Before), $it.Rel) 'White'
    $res = [pscustomobject]@{ Name = $it.File.Name; Rel = $it.Rel; Status = ''; Before = $it.Before; After = 0 }

    # length warning for audio (dry run and apply)
    if ($it.Kind -eq 'audio') {
      try {
        $dur = Get-Duration (Get-Probe $it.File.FullName)
        if ($null -ne $dur) {
          Write-Line "  length $(Format-Time $dur)"
          if ($dur -gt $MaxClipSec) { $warnings += "$($it.File.Name): $(Format-Time $dur) long, over the $MaxClipSec s clip rule. Cut it to a short clip; this script does not cut." }
        }
      } catch {
        Write-Line "  ERROR $($_.Exception.Message)" 'Red'; $res.Status = 'ERROR'; $results += $res; continue
      }
    }

    if ((Test-Path -LiteralPath $it.Out) -and -not $Force -and -not $TestLeak) {
      Write-Line "  SKIP $($it.Rel) already exists (add -Force to overwrite)" 'Yellow'
      $warnings += "$($it.File.Name): skipped, $($it.Rel) already exists"
      $res.Status = 'SKIP'; $results += $res; continue
    }

    if (-not $Apply) {
      try {
        if ($it.Kind -eq 'photo') {
          $plan = Get-PhotoPlan $it.File.FullName
          $t = Get-TargetSize $plan.W $plan.H
          $turn = ''
          if ($plan.Orientation -ne 1) { $turn = "turn upright (orientation $($plan.Orientation)), " }
          Write-Line "  would: ${turn}resize to $($t[0])x$($t[1]), JPEG quality $($JpegQualities[0]), remove all metadata, check, copy"
        } elseif ($it.Kind -eq 'ffphoto') {
          $v = @(Get-Prop (Get-Probe $it.File.FullName) 'streams' | Where-Object { $_ -and (Get-Prop $_ 'codec_type') -eq 'video' })
          if ($v.Count -eq 0) { throw 'ffprobe found no picture in it' }
          Write-Line "  would: convert with ffmpeg, resize to at most $MaxLongSide px, JPEG quality $($JpegQualities[0]), remove all metadata, check, copy"
        } else {
          Write-Line "  would: mono MP3 $AudioBitrate at $AudioRate Hz, remove tags and cover art, check, copy"
        }
        if (Test-Path -LiteralPath $it.Out) { Write-Line "  would overwrite $($it.Rel) (-Force)" 'Yellow' }
        $res.Status = 'DRY'
      } catch {
        Write-Line "  ERROR cannot read it: $($_.Exception.Message)" 'Red'; $res.Status = 'ERROR'
      }
      $results += $res; continue
    }

    try {
      if ($it.Kind -eq 'audio') { $c = Convert-Audio $it $work } else { $c = Convert-Photo $it $work }
    } catch {
      Write-Line "  ERROR $($_.Exception.Message)" 'Red'; $res.Status = 'ERROR'; $results += $res; continue
    }
    foreach ($w in $c.Warnings) { $warnings += "$($it.File.Name): $w" }
    $res.After = (Get-Item -LiteralPath $c.Path).Length
    Write-Line ("  {0}; {1}" -f ($c.Notes -join ', '), (Format-Size $res.After))

    if ($it.Kind -eq 'audio') { $problems = @(Test-CleanAudio $c.Path) } else { $problems = @(Test-CleanPhoto $c.Path) }

    $orig = Get-Item -LiteralPath $it.File.FullName
    if ($orig.Length -ne $it.Before -or $orig.LastWriteTimeUtc -ne $it.Stamp) { $problems += 'the ORIGINAL changed while processing (it should never be touched)' }

    if ($problems.Count -gt 0) {
      Write-Line "  FAIL $($it.Rel)" 'Red'
      foreach ($p in $problems) { Write-Line "       - $p" 'Red' }
      Write-Line '       not copied to media/' 'Red'
      Remove-Item -LiteralPath $c.Path -Force
      $res.Status = 'FAIL'; $results += $res; continue
    }
    if ($TestLeak) {
      if ($c.Notes -contains 'TEST: the original has no JPEG metadata to put back') {
        Write-Line '  TEST nothing to leak for this file, and the check passed it. Not copied (test mode).' 'Yellow'
        Remove-Item -LiteralPath $c.Path -Force
        $res.Status = 'SKIP'; $results += $res; continue
      }
      Write-Line '  FAIL the check passed a file that still has its metadata (bug in the checks). Not copied.' 'Red'
      Remove-Item -LiteralPath $c.Path -Force
      $res.Status = 'FAIL'; $results += $res; continue
    }

    [IO.File]::Copy($c.Path, $it.Out, $true)
    if ((Get-FileHash -LiteralPath $c.Path).Hash -ne (Get-FileHash -LiteralPath $it.Out).Hash) {
      Remove-Item -LiteralPath $it.Out -Force
      Write-Line "  FAIL the copy into media/ did not match; removed it" 'Red'
      $res.Status = 'FAIL'
    } else {
      Write-Line "  PASS $($it.Rel)" 'Green'
      $res.Status = 'PASS'
    }
    Remove-Item -LiteralPath $c.Path -Force
    $results += $res
  }
} finally {
  if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
}

# ---------- summary ----------
Write-Line ''
Write-Line 'Summary' 'Cyan'
$count = { param($s) @($results | Where-Object { $_.Status -eq $s }).Count }
Write-Line ("  photos {0}, audio {1}, ignored {2}" -f @($items | Where-Object { $_.Kind -ne 'audio' }).Count, @($items | Where-Object { $_.Kind -eq 'audio' }).Count, $ignored.Count)
if ($Apply) {
  Write-Line ("  PASS {0}   FAIL {1}   skipped {2}   errors {3}" -f (& $count 'PASS'), (& $count 'FAIL'), (& $count 'SKIP'), ((& $count 'ERROR') + $errors.Count))
  $done = @($results | Where-Object { $_.Status -eq 'PASS' })
  if ($done.Count -gt 0) {
    $b = ($done | Measure-Object Before -Sum).Sum; $a = ($done | Measure-Object After -Sum).Sum
    Write-Line ("  size of the files written: {0} before -> {1} after" -f (Format-Size $b), (Format-Size $a))
    foreach ($r in $done) { Write-Line ("    {0}: {1} -> {2}" -f $r.Rel, (Format-Size $r.Before), (Format-Size $r.After)) }
  }
} else {
  Write-Line ("  would process {0}   would skip {1}   errors {2}" -f (& $count 'DRY'), (& $count 'SKIP'), ((& $count 'ERROR') + $errors.Count))
}
foreach ($i in $ignored) { Write-Line "  ignored: $i" 'DarkGray' }
foreach ($e in $errors) { Write-Line "  ERROR $e" 'Red' }
if ($warnings.Count -gt 0) {
  Write-Line '  Warnings:' 'Yellow'
  foreach ($w in $warnings) { Write-Line "   - $w" 'Yellow' }
}
if (-not $Exiftool) { Write-Line '  (exiftool not installed: checked with the file bytes and ffprobe only. Optional: winget install --id OliverBetz.ExifTool -e)' 'DarkGray' }

$bad = (& $count 'FAIL') + (& $count 'ERROR') + $errors.Count
if ($bad -gt 0) { exit 1 }
exit 0
