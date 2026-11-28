param(
    [switch]$NoBrowser
)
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

Write-Host "=== LahmacunBlox & LahmacunStudio v5.0.0 GitHub & GitHub Pages Otomatik Yayıncı ===" -ForegroundColor Cyan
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
    & $ghExe repo create LahmacunBlox --public --source=. --remote=origin --push --description "LahmacunBlox & LahmacunStudio v5.0.0 — Çevrimiçi 3D R6 Oyun Platformu, Arkadaş Sistemi ve Gerçek Gemini 4 Studio AI (.EXE + .APK + Web)"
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

Write-Host "GitHub Release v5.0.0 (.EXE ve .APK dosyaları) yükleniyor..." -ForegroundColor Cyan
$releaseAssets = @()
foreach ($f in @("LahmacunBlox.exe", "LahmacunStudio.exe", "LahmacunBloxStudio.exe", "LahmacunBlox.apk")) {
    if (Test-Path "$PSScriptRoot\$f") {
        $releaseAssets += "$PSScriptRoot\$f"
    }
}

& $ghExe release view v5.0.0 --repo "$owner/LahmacunBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe release create v5.0.0 @releaseAssets --repo "$owner/LahmacunBlox" --title "LahmacunBlox & LahmacunStudio v5.0.0 (.EXE + .APK)" --notes "LahmacunBlox & LahmacunStudio v5.0.0 Tam Sürüm: Sol İkon Menülü Modern Arayüz, Çevrimiçi Arkadaş Ekleme & Odaya Katılma, Tekil 3D Balonlu Oyun İçi Sohbet, Gerçek Google Gemini 4 (gemini-4-hydrogen) Konuşmalı Studio AI, Saf R6 & Ücretsiz Katalog ve Güvenlik Yamaları."
} else {
    & $ghExe release upload v5.0.0 @releaseAssets --clobber --repo "$owner/LahmacunBlox"
}

$repoUrl = "https://github.com/$owner/LahmacunBlox"
$siteUrl = "https://$owner.github.io/LahmacunBlox/"
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "BAŞARIYLA YAYINLANDI!" -ForegroundColor Green
Write-Host "GitHub Deposu : $repoUrl" -ForegroundColor Cyan
Write-Host "Canlı Web Site: $siteUrl" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
if (!$NoBrowser) {
    Start-Process $siteUrl
}
