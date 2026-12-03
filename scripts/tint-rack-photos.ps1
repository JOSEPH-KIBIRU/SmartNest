# Tints the transparent white garment cut-outs into the rack colour variants.
# Input: transparent PNGs produced by scripts/remove-rack-backgrounds.mjs.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/tint-rack-photos.ps1 [-CutDir <path>]

param(
  [string]$CutDir = (Join-Path $env:TEMP 'rack-removed')
)

$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$outDir = Join-Path $root 'public\rail'

if (-not (Test-Path $CutDir)) {
  throw "Missing $CutDir. Run scripts/remove-rack-backgrounds.mjs first."
}

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class RackTint
{
    public static void Apply(string input, string output, string hex, double lo, double hi, double minF, double noiseAmp)
    {
        using (var src = new Bitmap(input))
        {
            int w = src.Width, h = src.Height;
            var data = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int stride = data.Stride;
            byte[] px = new byte[stride * h];
            Marshal.Copy(data.Scan0, px, 0, px.Length);

            Color target = ColorTranslator.FromHtml(hex);

            for (int y = 0; y < h; y++)
            {
                for (int x = 0; x < w; x++)
                {
                    int i = (y * stride) + (x * 4);
                    byte alpha = px[i + 3];
                    if (alpha < 6)
                    {
                        px[i + 3] = 0;
                        continue;
                    }

                    double lum = (0.299 * px[i + 2]) + (0.587 * px[i + 1]) + (0.114 * px[i]);
                    double n = (lum - lo) / (hi - lo);
                    if (n < 0) n = 0;
                    if (n > 1) n = 1;
                    double f = minF + ((1.0 - minF) * n);

                    if (noiseAmp > 0)
                    {
                        double noise = (ValueNoise(x / 48.0, y / 48.0, 1) * 0.5)
                            + (ValueNoise(x / 16.0, y / 16.0, 2) * 0.3)
                            + (ValueNoise(x / 5.0, y / 5.0, 3) * 0.2);
                        f *= 1.0 + ((noise - 0.5) * noiseAmp);
                    }

                    px[i + 2] = (byte)Math.Min(255, Math.Max(0, Math.Round(target.R * f)));
                    px[i + 1] = (byte)Math.Min(255, Math.Max(0, Math.Round(target.G * f)));
                    px[i] = (byte)Math.Min(255, Math.Max(0, Math.Round(target.B * f)));
                }
            }

            // Soften the alpha edge by one pixel.
            byte[] alphaMap = new byte[w * h];
            for (int y = 0; y < h; y++)
            {
                for (int x = 0; x < w; x++)
                {
                    alphaMap[(y * w) + x] = px[(y * stride) + (x * 4) + 3];
                }
            }
            for (int y = 0; y < h; y++)
            {
                for (int x = 0; x < w; x++)
                {
                    int sum = 0;
                    int count = 0;
                    for (int dy = -1; dy <= 1; dy++)
                    {
                        for (int dx = -1; dx <= 1; dx++)
                        {
                            int yy = y + dy;
                            int xx = x + dx;
                            if (yy >= 0 && yy < h && xx >= 0 && xx < w)
                            {
                                sum += alphaMap[(yy * w) + xx];
                                count++;
                            }
                        }
                    }
                    px[(y * stride) + (x * 4) + 3] = (byte)(sum / count);
                }
            }

            Marshal.Copy(px, 0, data.Scan0, px.Length);
            src.UnlockBits(data);
            src.Save(output, ImageFormat.Png);
        }
    }

    private static double Hash(int x, int y, int seed)
    {
        unchecked
        {
            int n = (x * 374761393) ^ (y * 668265263) ^ (seed * 1442695041);
            n = (n ^ (n >> 13)) * 1274126177;
            return ((n ^ (n >> 16)) & 0x7fffffff) / (double)0x7fffffff;
        }
    }

    private static double ValueNoise(double x, double y, int seed)
    {
        int x0 = (int)Math.Floor(x);
        int y0 = (int)Math.Floor(y);
        double fx = x - x0;
        double fy = y - y0;
        double sx = fx * fx * (3 - (2 * fx));
        double sy = fy * fy * (3 - (2 * fy));
        double a = Hash(x0, y0, seed);
        double b = Hash(x0 + 1, y0, seed);
        double c = Hash(x0, y0 + 1, seed);
        double d = Hash(x0 + 1, y0 + 1, seed);
        return a + ((b - a) * sx) + ((c - a) * sy) + ((a - b - c + d) * sx * sy);
    }
}
"@

# White variants keep the original photography.
Copy-Item (Join-Path $CutDir 'shirt-white.png') (Join-Path $outDir 'shirt-white.png') -Force
Copy-Item (Join-Path $CutDir 'tshirt-white.png') (Join-Path $outDir 't-shirt-white.png') -Force

$tints = @(
  # Shirts
  @{ source = 'shirt-white.png'; out = 'shirt-sky-blue.png'; hex = '#8fb3d9'; lo = 240; hi = 246; minF = 0.45; noise = 0.10 },
  @{ source = 'shirt-white.png'; out = 'shirt-navy.png'; hex = '#2b3b55'; lo = 240; hi = 246; minF = 0.45; noise = 0.10 },
  @{ source = 'shirt-white.png'; out = 'shirt-sage.png'; hex = '#93a68c'; lo = 240; hi = 246; minF = 0.45; noise = 0.10 },
  @{ source = 'shirt-white.png'; out = 'shirt-stone.png'; hex = '#bfb7aa'; lo = 240; hi = 246; minF = 0.45; noise = 0.10 },
  # T-shirts
  @{ source = 'tshirt-white.png'; out = 't-shirt-black.png'; hex = '#232323'; lo = 239; hi = 244; minF = 0.45; noise = 0.10 },
  @{ source = 'tshirt-white.png'; out = 't-shirt-sand.png'; hex = '#d6c3a5'; lo = 239; hi = 244; minF = 0.45; noise = 0.10 },
  @{ source = 'tshirt-white.png'; out = 't-shirt-olive.png'; hex = '#6d7a52'; lo = 239; hi = 244; minF = 0.45; noise = 0.10 },
  @{ source = 'tshirt-white.png'; out = 't-shirt-navy.png'; hex = '#2b3b55'; lo = 239; hi = 244; minF = 0.45; noise = 0.10 },
  # Trousers
  @{ source = 'pants-white.png'; out = 'pants-black.png'; hex = '#232323'; lo = 232; hi = 250; minF = 0.35; noise = 0.05 },
  @{ source = 'pants-white.png'; out = 'pants-navy.png'; hex = '#2b3b55'; lo = 232; hi = 250; minF = 0.35; noise = 0.05 },
  @{ source = 'pants-white.png'; out = 'pants-khaki.png'; hex = '#b7a27a'; lo = 232; hi = 250; minF = 0.35; noise = 0.05 },
  @{ source = 'pants-white.png'; out = 'pants-grey.png'; hex = '#7d7d7d'; lo = 232; hi = 250; minF = 0.35; noise = 0.05 },
  @{ source = 'pants-white.png'; out = 'pants-brown.png'; hex = '#6b4a36'; lo = 232; hi = 250; minF = 0.35; noise = 0.05 },
  # Dresses
  @{ source = 'dress-skater-white.png'; out = 'dress-black.png'; hex = '#232323'; lo = 228; hi = 250; minF = 0.35; noise = 0.04 },
  @{ source = 'dress-skater-white.png'; out = 'dress-terracotta.png'; hex = '#b46a4f'; lo = 228; hi = 250; minF = 0.35; noise = 0.04 },
  @{ source = 'dress-skater-white.png'; out = 'dress-sage.png'; hex = '#93a68c'; lo = 228; hi = 250; minF = 0.35; noise = 0.04 },
  @{ source = 'dress-skater-white.png'; out = 'dress-navy.png'; hex = '#2b3b55'; lo = 228; hi = 250; minF = 0.35; noise = 0.04 },
  @{ source = 'dress-skater-white.png'; out = 'dress-cream.png'; hex = '#e9dfcd'; lo = 228; hi = 250; minF = 0.35; noise = 0.04 },
  # Hoodies
  @{ source = 'hoodie-white.png'; out = 'hoodie-black.png'; hex = '#232323'; lo = 195; hi = 245; minF = 0.35; noise = 0.04 },
  @{ source = 'hoodie-white.png'; out = 'hoodie-grey.png'; hex = '#8a8a8a'; lo = 195; hi = 245; minF = 0.35; noise = 0.04 },
  @{ source = 'hoodie-white.png'; out = 'hoodie-navy.png'; hex = '#2b3b55'; lo = 195; hi = 245; minF = 0.35; noise = 0.04 },
  @{ source = 'hoodie-white.png'; out = 'hoodie-olive.png'; hex = '#6d7a52'; lo = 195; hi = 245; minF = 0.35; noise = 0.04 },
  @{ source = 'hoodie-white.png'; out = 'hoodie-cream.png'; hex = '#e9dfcd'; lo = 195; hi = 245; minF = 0.35; noise = 0.04 }
)

foreach ($tint in $tints) {
  [RackTint]::Apply(
    (Join-Path $CutDir $tint.source),
    (Join-Path $outDir $tint.out),
    $tint.hex,
    $tint.lo,
    $tint.hi,
    $tint.minF,
    $tint.noise
  )
  Write-Host "tinted $($tint.out)"
}

# Jacket photos already come in their real colourways.
$jackets = @(
  'jacket-black-grey.png',
  'jacket-black-red.png',
  'jacket-burgundy-grey.png',
  'jacket-navy-grey.png',
  'jacket-black-yellow.png'
)

foreach ($jacket in $jackets) {
  $source = Join-Path $CutDir $jacket
  if (-not (Test-Path $source)) {
    throw "Missing $source. Run the background-removal step first."
  }
  Copy-Item $source (Join-Path $outDir $jacket) -Force
  Write-Host "copied $jacket"
}

# Remove the old vector assets and the jacket photos whose white sleeves were
# lost during background removal.
Remove-Item (Join-Path $outDir 'jacket-black-white.png') -Force -ErrorAction SilentlyContinue
Remove-Item (Join-Path $outDir 'jacket-navy-white.png') -Force -ErrorAction SilentlyContinue
Get-ChildItem $outDir -Filter *.svg | Remove-Item -Force -ErrorAction SilentlyContinue

Write-Host 'Rack photos ready.'
