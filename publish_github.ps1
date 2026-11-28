Set-Location $PSScriptRoot

$ghExe = "gh"
if (!(Get-Command gh -ErrorAction SilentlyContinue)) {
    if (Test-Path "C:\Program Files\GitHub CLI\gh.exe") {
        $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
    } else {
        Write-Host "GitHub CLI (gh) kuruluyor..." -ForegroundColor Cyan
        winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements
        $ghExe = "C:\Program Files\GitHub CLI\gh.exe"
    }
}

Write-Host "=== LahmacunBlox GitHub & GitHub Pages Otomatik Yayıncı ===" -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
& $ghExe auth status >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Tarayıcıda GitHub hesabınızı onaylayın..." -ForegroundColor Yellow
    "`n" | & $ghExe auth login --hostname github.com --git-protocol https --web -s workflow
    if ($LASTEXITCODE -ne 0) { throw "GitHub girişi tamamlanamadı." }
}

$owner = (& $ghExe api user --jq .login).Trim()
Write-Host "GitHub Kullanıcısı: $owner" -ForegroundColor Green

& $ghExe repo view "$owner/LahmacunBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe repo create LahmacunBlox --public --source=. --remote=origin --push --description "LAHMACUNBLOX (2008 Classic Edition) — 3D Online Building Toy, Lahmacun Studio (.RBXL/.RBXM) & Android (.EXE + .APK + Web)"
} else {
    git remote remove origin >$null 2>&1
    git remote add origin "https://github.com/$owner/LahmacunBlox.git"
    git push -u origin main --force
}

Write-Host "GitHub Pages (/docs) aktifleştiriliyor..." -ForegroundColor Cyan
& $ghExe api "repos/$owner/LahmacunBlox/pages" -X POST -f "source[branch]=main" -f "source[path]=/docs" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe api "repos/$owner/LahmacunBlox/pages" -X PUT -f "source[branch]=main" -f "source[path]=/docs" >$null 2>&1
}

Write-Host "GitHub Release v3.0.0 (.EXE ve .APK dosyaları) yükleniyor..." -ForegroundColor Cyan
$releaseAssets = @("$PSScriptRoot\LahmacunBlox.exe", "$PSScriptRoot\LahmacunBloxStudio.exe")
if (Test-Path "$PSScriptRoot\LahmacunBlox.apk") {
    $releaseAssets += "$PSScriptRoot\LahmacunBlox.apk"
}
& $ghExe release view v3.0.0 --repo "$owner/LahmacunBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe release create v3.0.0 @releaseAssets --repo "$owner/LahmacunBlox" --title "LAHMACUNBLOX & Lahmacun Studio v3.0.0 (.EXE + .APK)" --notes "LAHMACUNBLOX 2008 Classic Tam Sürüm: LahmacunBlox.exe (2008 Klasik Oyun Platformu + R6/R15 + Lahmacun Coin), LahmacunBloxStudio.exe (3D Oyun Motoru + .RBXL/.RBXM İçe Aktarma + Terrain + AI) ve LahmacunBlox.apk (Android Mobil Paketi)."
} else {
    & $ghExe release upload v3.0.0 @releaseAssets --clobber --repo "$owner/LahmacunBlox"
}

$repoUrl = "https://github.com/$owner/LahmacunBlox"
$siteUrl = "https://$owner.github.io/LahmacunBlox/"
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "BAŞARIYLA YAYINLANDI!" -ForegroundColor Green
Write-Host "GitHub Deposu : $repoUrl" -ForegroundColor Cyan
Write-Host "Canlı Web Site: $siteUrl (1-2 dk içinde aktif olur)" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
Start-Process $repoUrl
