# Rebuilds every /rack product photo from the online flat-lay sources.
#
# Pipeline:
#   1. download source product photos
#   2. convert to RGBA PNG (background removal needs 4 channels)
#   3. remove the background with scripts/remove-rack-backgrounds.mjs
#   4. tint the white garments and copy the jacket colourways with
#      scripts/tint-rack-photos.ps1
#
# One-time dependency for step 3:
#   npm install --no-save @imgly/background-removal-node
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File scripts/prepare-rack-photos.ps1

param(
  [string]$CutDir = (Join-Path $env:TEMP 'rack-removed')
)

$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$srcDir = Join-Path $env:TEMP 'smartnest-rack-sources'
$rgbaDir = Join-Path $env:TEMP 'smartnest-rack-rgba'

New-Item -ItemType Directory -Force $srcDir | Out-Null
New-Item -ItemType Directory -Force $rgbaDir | Out-Null
New-Item -ItemType Directory -Force $CutDir | Out-Null
Get-ChildItem $rgbaDir -Filter *.png | Remove-Item -Force -ErrorAction SilentlyContinue

if (-not (Test-Path (Join-Path $root 'node_modules\@imgly\background-removal-node'))) {
  throw 'Missing @imgly/background-removal-node. Run: npm install --no-save @imgly/background-removal-node'
}

Add-Type -AssemblyName System.Drawing

$sources = @(
  @{ file = 'shirt-white.jpg'; url = 'https://files.cdn.printful.com/products/920/23676_1767341968.jpg' },
  @{ file = 'tshirt-white.jpg'; url = 'https://files.cdn.printful.com/products/1482/46406_1773838262.jpg' },
  @{ file = 'hoodie-white.jpg'; url = 'https://files.cdn.printful.com/products/919/23668_1767344394.jpg' },
  @{ file = 'pants-white.jpg'; url = 'https://files.cdn.printful.com/products/1479/46254_1772004261.jpg' },
  @{ file = 'dress-skater-white.jpg'; url = 'https://files.cdn.printful.com/products/1477/46399_1774867757.jpg' },
  @{ file = 'jacket-black-grey.jpg'; url = 'https://files.cdn.printful.com/products/1465/45970_1778490581.jpg' },
  @{ file = 'jacket-black-red.jpg'; url = 'https://files.cdn.printful.com/products/1465/45969_1778490581.jpg' },
  @{ file = 'jacket-navy-grey.jpg'; url = 'https://files.cdn.printful.com/products/1465/45988_1778490581.jpg' },
  @{ file = 'jacket-burgundy-grey.jpg'; url = 'https://files.cdn.printful.com/products/1465/45951_1778490581.jpg' },
  @{ file = 'jacket-black-yellow.jpg'; url = 'https://files.cdn.printful.com/products/1465/45976_1778490581.jpg' }
)

foreach ($source in $sources) {
  $jpg = Join-Path $srcDir $source.file
  if (-not (Test-Path $jpg)) {
    Invoke-WebRequest -Uri $source.url -OutFile $jpg -UseBasicParsing -TimeoutSec 120
  }

  $pngName = [IO.Path]::GetFileNameWithoutExtension($source.file) + '.png'
  $image = [System.Drawing.Image]::FromFile($jpg)
  $rgba = New-Object System.Drawing.Bitmap $image.Width, $image.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($rgba)
  $graphics.Clear([System.Drawing.Color]::White)
  $graphics.DrawImage($image, 0, 0, $image.Width, $image.Height)
  $graphics.Dispose()
  $rgba.Save((Join-Path $rgbaDir $pngName), [System.Drawing.Imaging.ImageFormat]::Png)
  $rgba.Dispose()
  $image.Dispose()
  Write-Host "converted $pngName"
}

Get-ChildItem $CutDir -Filter *.png | Remove-Item -Force -ErrorAction SilentlyContinue

Push-Location $root
try {
  node scripts/remove-rack-backgrounds.mjs $rgbaDir $CutDir
  if ($LASTEXITCODE -ne 0) {
    throw 'Background removal failed.'
  }
} finally {
  Pop-Location
}

& powershell -ExecutionPolicy Bypass -File (Join-Path $root 'scripts/tint-rack-photos.ps1') -CutDir $CutDir
if ($LASTEXITCODE -ne 0) {
  throw 'Tinting failed.'
}

& powershell -ExecutionPolicy Bypass -File (Join-Path $root 'scripts/normalize-rack-photos.ps1')
if ($LASTEXITCODE -ne 0) {
  throw 'Normalising failed.'
}

Write-Host 'Rack photos rebuilt.'
