param([Parameter(Mandatory=$true)][string]$BaseDirectory)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$base = $BaseDirectory
$cuts = Get-Content (Join-Path $PSScriptRoot 'cuts.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$grid = [Drawing.Image]::FromFile((Join-Path $base 'grid.png'))
$tow = [Drawing.Image]::FromFile((Join-Path $base 'tow.png'))
$gold = [Drawing.Color]::FromArgb(255,213,56)
$white = [Drawing.Color]::White
$dark = [Drawing.Color]::FromArgb(15,19,27)
$family = [Drawing.FontFamily]::new('Malgun Gothic')
$format = [Drawing.StringFormat]::new()
$format.Alignment = [Drawing.StringAlignment]::Center
$format.LineAlignment = [Drawing.StringAlignment]::Center
function Write-Line($g,[string]$value,[int]$size,[int]$x,[int]$y,[Drawing.Color]$color,[int]$maxWidth) {
    $path = [Drawing.Drawing2D.GraphicsPath]::new()
    do {
        $path.Reset()
        $path.AddString($value,$family,[int][Drawing.FontStyle]::Bold,$size,[Drawing.PointF]::new($x,$y),$format)
        $size -= 2
    } while ($path.GetBounds().Width -gt $maxWidth -and $size -gt 12)
    $stroke = [Drawing.Pen]::new($dark, [Math]::Max(3, $size / 11))
    $stroke.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
    $brush = [Drawing.SolidBrush]::new($color)
    $g.DrawPath($stroke,$path)
    $g.FillPath($brush,$path)
    $brush.Dispose()
    $stroke.Dispose()
    $path.Dispose()
}
for($i=0;$i -lt $cuts.Count;$i++) {
    $cut = $cuts[$i]
    $bitmap = [Drawing.Bitmap]::new(1080,1920)
    $g = [Drawing.Graphics]::FromImage($bitmap)
    $g.Clear($dark)
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $full = [Drawing.Rectangle]::new(0,0,1080,1920)
    $attr = [Drawing.Imaging.ImageAttributes]::new()
    if ($cut.muted) {
        $matrix = [Drawing.Imaging.ColorMatrix]::new()
        $matrix.Matrix00 = $matrix.Matrix01 = $matrix.Matrix02 = .299
        $matrix.Matrix10 = $matrix.Matrix11 = $matrix.Matrix12 = .587
        $matrix.Matrix20 = $matrix.Matrix21 = $matrix.Matrix22 = .114
        $attr.SetColorMatrix($matrix)
    }
    if($cut.image -eq 3) {
        $fitWidth = [single]($tow.Height * 1080 / 1920)
        $g.DrawImage($tow,$full,[single](($tow.Width-$fitWidth)/2),[single]0,$fitWidth,[single]$tow.Height,[Drawing.GraphicsUnit]::Pixel)
        $top = [Drawing.Rectangle]::new(0,0,1080,[int]($tow.Height*1080/$tow.Width))
        $g.DrawImage($tow,$top)
    } else {
        $tw = $grid.Width / 2
        $th = $grid.Height / 2
        $cw = [Math]::Min($tw,$th*1080/1920)/1.02
        $ch = $cw*1920/1080
        $sx = ($cut.image % 2)*$tw + ($tw-$cw)/2
        $sy = [Math]::Floor($cut.image/2)*$th + ($th-$ch)/2
        $g.DrawImage($grid,$full,[single]$sx,[single]$sy,[single]$cw,[single]$ch,[Drawing.GraphicsUnit]::Pixel,$attr)
    }
    $shade = [Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Rectangle]::new(0,820,1080,1100),[Drawing.Color]::Transparent,[Drawing.Color]::FromArgb(242,0,0,0),90)
    $g.FillRectangle($shade,0,820,1080,1100)
    $tag = [Drawing.SolidBrush]::new($dark)
    $g.FillRectangle($tag,48,48,340,68)
    Write-Line $g '가상 상황 · AI 재연' 34 218 82 $white 320
    for($j=0;$j -lt $cut.lines.Count;$j++) {
        $color = if($j -eq $cut.accent){$gold}else{$white}
        $fontSize = if($j -eq 0 -and $cut.size -ge 88){104}else{2*$cut.size}
        Write-Line $g $cut.lines[$j] $fontSize 514 (1310+172*$j) $color 908
    }
    if($cut.note) { Write-Line $g $cut.note 48 514 1604 $white 890 }
    $bitmap.Save((Join-Path $base ('cut-{0:00}.png' -f $i)),[Drawing.Imaging.ImageFormat]::Png)
    $tag.Dispose()
    $shade.Dispose()
    $attr.Dispose()
    $g.Dispose()
    $bitmap.Dispose()
}
$grid.Dispose()
$tow.Dispose()
$family.Dispose()
$format.Dispose()
