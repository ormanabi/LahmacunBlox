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

Write-Host "=== LahmacunBlox & LahmacunStudio v7.0.0 GitHub & GitHub Pages Otomatik Yayıncı ===" -ForegroundColor Cyan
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
    & $ghExe repo create LahmacunBlox --public --source=. --remote=origin --push --description "LahmacunBlox & LahmacunStudio v6.0.0 — Resmi Kurulum Aracı (LahmacunBloxInstaller.exe), 1:1 Roblox Studio Luau (Script/LocalScript/ModuleScript), Tam .RBXL/.RBXM Desteği ve Gerçek Gemini 4 AI"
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

Write-Host "GitHub Release v7.0.0 (LahmacunBloxInstaller.exe, .EXE ve .APK dosyaları) yükleniyor..." -ForegroundColor Cyan
$releaseAssets = @()
foreach ($f in @("LahmacunBloxInstaller.exe", "LahmacunBlox.exe", "LahmacunStudio.exe", "LahmacunBloxStudio.exe", "LahmacunBlox.apk")) {
    if (Test-Path "$PSScriptRoot\$f") {
        $releaseAssets += "$PSScriptRoot\$f"
    }
}

& $ghExe release view v7.0.0 --repo "$owner/LahmacunBlox" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    & $ghExe release create v7.0.0 @releaseAssets --repo "$owner/LahmacunBlox" --title "LahmacunBlox & LahmacunStudio v7.0.0 (Source PBR + .RBXL/.GMA + LahmacunBloxInstaller.exe)" --notes "LahmacunBlox & LahmacunStudio v7.0.0 Tam Sürüm: Source Engine PBR dokular + taktik fener [F] + eğilme [C] + fizik kutusu tutma [E] + levye/fizik silahı, Garry's Mod (.gma) ve Source (.bsp/.mdl) aktarımı, tam .RBXL/.RBXM uyumluluğu (rbxassetid:// dokular, devre dışı ScreenGui filtreleme, özel Tool ve Sound desteği), Studio'da Shift çoklu seçim + Ctrl+G Model gruplama + Klasör (Folder) + Ctrl+D kamera düzeltmesi, %100 görünür ve ultra akıcı çok oyunculu senkronizasyon, ve web sitesinde uygulama açma izni penceresi."
} else {
    & $ghExe release upload v7.0.0 @releaseAssets --clobber --repo "$owner/LahmacunBlox"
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
