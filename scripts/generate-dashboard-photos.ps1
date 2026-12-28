Add-Type -AssemblyName System.Drawing

$clientRoot = Join-Path (Split-Path $PSScriptRoot -Parent) 'expo-client'
$outputRoot = Join-Path $clientRoot 'assets/dashboard-photos'
[System.IO.Directory]::CreateDirectory($outputRoot) | Out-Null
$places = @('sigiriya-rock', 'mirissa-beach', 'galle-fort', 'ella-nine-arch', 'yala-national-park', 'dambulla-cave-temple', 'temple-tooth')
$jpegEncoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$encoderParameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
$encoderParameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [long]94)

foreach ($place in $places) {
    foreach ($name in @('cover', 'gallery-1', 'gallery-2')) {
        $sourcePath = Join-Path $clientRoot "assets/pois/$place/$name.jpg"
        $source = [System.Drawing.Image]::FromFile($sourcePath)
        try {
            # Remove the contact-sheet dividers and adjacent tile edges.
            $left = [int][Math]::Ceiling($source.Width * 0.008)
            $top = [int][Math]::Ceiling($source.Height * 0.008)
            $right = [int][Math]::Ceiling($source.Width * 0.055)
            $bottom = [int][Math]::Ceiling($source.Height * 0.015)
            $width = $source.Width - $left - $right
            $height = $source.Height - $top - $bottom
            $bitmap = [System.Drawing.Bitmap]::new($width, $height)
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $destination = [System.Drawing.Rectangle]::new(0, 0, $width, $height)
                $crop = [System.Drawing.Rectangle]::new($left, $top, $width, $height)
                $graphics.DrawImage($source, $destination, $crop, [System.Drawing.GraphicsUnit]::Pixel)
                $bitmap.Save((Join-Path $outputRoot "$place-$name.jpg"), $jpegEncoder, $encoderParameters)
            } finally {
                $graphics.Dispose()
                $bitmap.Dispose()
            }
        } finally {
            $source.Dispose()
        }
    }
}
$encoderParameters.Dispose()
Write-Output "Dashboard photos written to $outputRoot"
