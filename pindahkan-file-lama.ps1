# Memindahkan folder halaman LAMA keluar dari proyek (tidak menghapus).
# Yang tetap di src\pages: SudahLogin, BelomLogin, Umum, Bersama, PANDUAN-HALAMAN.md
$pages  = "D:\dimsumku-react\src\pages"
$tujuan = "D:\dimsumku-react-lama\pages-lama-" + (Get-Date -Format "yyyyMMdd-HHmm")
$tetap  = @("SudahLogin", "BelomLogin", "Umum", "Bersama", "PANDUAN-HALAMAN.md")
New-Item -ItemType Directory -Force -Path $tujuan | Out-Null
Get-ChildItem $pages | Where-Object { $tetap -notcontains $_.Name } | ForEach-Object {
  Move-Item $_.FullName $tujuan -Force
  Write-Host "dipindah: $($_.Name)"
}
Write-Host ""
Write-Host "Selesai. Folder lama ada di $tujuan"
Write-Host "Sekarang src\pages hanya berisi:"
Get-ChildItem $pages | ForEach-Object { Write-Host "  $($_.Name)" }
