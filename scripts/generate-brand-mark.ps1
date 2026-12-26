Add-Type -AssemblyName System.Drawing

$outputDirectory = Join-Path (Split-Path $PSScriptRoot -Parent) 'expo-client/assets/brand'
[System.IO.Directory]::CreateDirectory($outputDirectory) | Out-Null
$bitmap = [System.Drawing.Bitmap]::new(256, 256, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graphics.ScaleTransform(4, 4)
$graphics.Clear([System.Drawing.Color]::Transparent)

function New-BrandPoint([single]$x, [single]$y) {
    [System.Drawing.PointF]::new($x, $y)
}

$gold = [System.Drawing.ColorTranslator]::FromHtml('#F4B744')
$lightGold = [System.Drawing.ColorTranslator]::FromHtml('#FFE0A0')
$deepGold = [System.Drawing.ColorTranslator]::FromHtml('#D49432')
$arcPen = [System.Drawing.Pen]::new($gold, 2.6)
$arcPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$arcPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$graphics.DrawArc($arcPen, 9, 9, 46, 46, 48, 264)

$crown = [System.Drawing.PointF[]]@(
    (New-BrandPoint 21 28), (New-BrandPoint 28 32), (New-BrandPoint 33 23),
    (New-BrandPoint 38 32), (New-BrandPoint 45 27), (New-BrandPoint 42 37),
    (New-BrandPoint 24 37)
)
$crownBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    (New-BrandPoint 22 23), (New-BrandPoint 43 39), $lightGold, $deepGold
)
$graphics.FillPolygon($crownBrush, $crown)

$wavePen = [System.Drawing.Pen]::new($gold, 1.8)
$wavePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$wavePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$wave = [System.Drawing.Drawing2D.GraphicsPath]::new()
$wave.AddBezier((New-BrandPoint 22 42), (New-BrandPoint 26 39), (New-BrandPoint 30 45), (New-BrandPoint 34 42))
$wave.AddBezier((New-BrandPoint 34 42), (New-BrandPoint 38 39), (New-BrandPoint 42 44), (New-BrandPoint 46 41))
$graphics.DrawPath($wavePen, $wave)

$outputPath = Join-Path $outputDirectory 'royal-mark.png'
$bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$wave.Dispose()
$wavePen.Dispose()
$crownBrush.Dispose()
$arcPen.Dispose()
$graphics.Dispose()
$bitmap.Dispose()
Write-Output $outputPath
