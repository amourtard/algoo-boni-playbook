param(
    [Parameter(Mandatory=$true)][string]$WorkDirectory,
    [string]$Ffmpeg = 'ffmpeg'
)

$ErrorActionPreference = 'Stop'
$work = (Resolve-Path -LiteralPath $WorkDirectory).Path
$audio = Join-Path $work 'parking-entrance-story-mix.wav'
$cutFile = Join-Path $PSScriptRoot 'cuts.json'
foreach ($name in 'grid.png','tow.png','parking-entrance-story-mix.wav') {
    if (!(Test-Path -LiteralPath (Join-Path $work $name) -PathType Leaf)) {
        throw "Missing source asset: $name"
    }
}
$encoder = (Get-Command $Ffmpeg -ErrorAction Stop).Source
$probe = Join-Path (Split-Path $encoder) 'ffprobe.exe'
if (!(Test-Path -LiteralPath $probe)) { throw 'ffprobe.exe must be next to FFmpeg.' }

$durationText = & $probe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $audio
if ($LASTEXITCODE -ne 0) { throw 'Could not read WAV duration.' }
$culture = [Globalization.CultureInfo]::InvariantCulture
$duration = [double]::Parse($durationText, $culture)
$cuts = Get-Content -LiteralPath $cutFile -Raw -Encoding UTF8 | ConvertFrom-Json
$concat = [Collections.Generic.List[string]]::new()
$concat.Add('ffconcat version 1.0')
for ($i=0; $i -lt $cuts.Count; $i++) {
    $end = if ($i+1 -lt $cuts.Count) { $cuts[$i+1].at } else { $duration }
    $length = $end - $cuts[$i].at
    if ($length -le 0) { throw "Invalid duration for cut $i." }
    $concat.Add(("file 'cut-{0:00}.png'" -f $i))
    $concat.Add('option framerate 30')
    $concat.Add('duration ' + $length.ToString('0.000000', $culture))
}
$concat.Add(("file 'cut-{0:00}.png'" -f ($cuts.Count-1)))
$concat.Add('option framerate 30')
$concatFile = Join-Path $work 'cuts.ffconcat'
[IO.File]::WriteAllLines($concatFile, $concat, [Text.Encoding]::ASCII)
& (Join-Path $PSScriptRoot 'draw.ps1') -BaseDirectory $work
$output = Join-Path $work 'algoo-boni-parking-entrance.mp4'
& $encoder -hide_banner -loglevel error -y -safe 0 -f concat -i $concatFile -i $audio -map 0:v:0 -map 1:a:0 -vf 'fps=30,format=yuv420p' -c:v libx264 -preset fast -crf 19 -c:a aac -b:a 160k -movflags +faststart -shortest $output
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg encoding failed.' }
Write-Output $output
