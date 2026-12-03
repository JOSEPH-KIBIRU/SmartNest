# Normalises rack cut-outs so every garment hangs from the same point:
# crop to the visible garment, scale it, then top-align it on a 700x1000 canvas.
#
# Usage: powershell -ExecutionPolicy Bypass -File scripts/normalize-rack-photos.ps1

$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$railDir = Join-Path $root 'public\rail'

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class RackNormalize
{
    public static void Apply(string input, string output, int canvasW, int canvasH, int padding)
    {
        using (var src = new Bitmap(input))
        {
            int w = src.Width, h = src.Height;
            var data = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            int stride = data.Stride;
            byte[] px = new byte[stride * h];
            Marshal.Copy(data.Scan0, px, 0, px.Length);
            src.UnlockBits(data);

            int minX = w, minY = h, maxX = -1, maxY = -1;
            for (int y = 0; y < h; y++)
            {
                for (int x = 0; x < w; x++)
                {
                    if (px[(y * stride) + (x * 4) + 3] < 12) continue;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }

            int cw = maxX - minX + 1;
            int ch = maxY - minY + 1;
            if (cw <= 0 || ch <= 0) throw new Exception("No visible pixels in " + input);

            using (var cropped = new Bitmap(cw, ch, PixelFormat.Format32bppArgb))
            {
                var cd = cropped.LockBits(new Rectangle(0, 0, cw, ch), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                byte[] cpx = new byte[cd.Stride * ch];
                for (int y = 0; y < ch; y++)
                {
                    Buffer.BlockCopy(px, ((minY + y) * stride) + (minX * 4), cpx, y * cd.Stride, cw * 4);
                }
                Marshal.Copy(cpx, 0, cd.Scan0, cpx.Length);
                cropped.UnlockBits(cd);

                using (var canvas = new Bitmap(canvasW, canvasH, PixelFormat.Format32bppArgb))
                {
                    using (var g = Graphics.FromImage(canvas))
                    {
                        g.Clear(Color.Transparent);
                        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                        g.SmoothingMode = SmoothingMode.HighQuality;
                        g.PixelOffsetMode = PixelOffsetMode.HighQuality;

                        double scale = Math.Min((canvasW - (2.0 * padding)) / cw, (canvasH - (2.0 * padding)) / ch);
                        int dw = (int)Math.Round(cw * scale);
                        int dh = (int)Math.Round(ch * scale);
                        g.DrawImage(cropped, (canvasW - dw) / 2, padding, dw, dh);
                    }
                    canvas.Save(output, ImageFormat.Png);
                }
            }
        }
    }
}
"@

$files = Get-ChildItem $railDir -Filter *.png
foreach ($file in $files) {
  $temp = Join-Path $env:TEMP ("normalize-" + $file.Name)
  [RackNormalize]::Apply($file.FullName, $temp, 700, 1000, 18)
  Move-Item $temp $file.FullName -Force
  Write-Host "normalised $($file.Name)"
}

Write-Host "Normalised $($files.Count) rack photos."
