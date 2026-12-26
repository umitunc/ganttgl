@echo off
setlocal enabledelayedexpansion

pushd "%~dp0.."

echo ============================================================================
echo   ganttgl - NPM Publish ve Canli Sunucu Deploy Araci
echo ============================================================================

for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set "CURRENT_VER=%%v"
for /f "delims=" %%v in ('node -p "const [ma,mi,pa]=require('./package.json').version.split('.').map(Number);let nPa=pa+1,nMi=mi,nMa=ma;if(nPa>=10){nPa=0;nMi++;}if(nMi>=10){nMi=0;nMa++;}[nMa,nMi,nPa].join('.')"') do set "AUTO_NEXT_VER=%%v"
echo Mevcut surum   : v%CURRENT_VER%
echo Otomatik hedef : v%AUTO_NEXT_VER% (10 patch -^> +1 minor, 10 minor -^> +1 major)
echo.

set "NO_PAUSE=0"
set "SKIP_TESTS=0"
set "BUMP_TYPE="

:parse_args
if "%~1"=="" goto args_done
if /i "%~1"=="--check" (
    echo [OK] commands\publish.bat sozdizimi ve surum okuma testi basarili: v%CURRENT_VER% -^> v%AUTO_NEXT_VER%
    popd
    exit /b 0
)
if /i "%~1"=="--no-pause" (
    set "NO_PAUSE=1"
) else if /i "%~1"=="--skip-tests" (
    set "SKIP_TESTS=1"
) else if "!BUMP_TYPE!"=="" (
    set "BUMP_TYPE=%~1"
)
shift
goto parse_args

:args_done
if "%SKIP_TESTS%"=="0" (
    if /i not "%BUMP_TYPE%"=="deploy" (
        echo [0/7] Yayin oncesi test kapisi calistiriliyor: commands\run-all-tests.bat --no-pause ...
        call "%~dp0run-all-tests.bat" --no-pause
        if errorlevel 1 (
            echo [HATA] Test kapisi basarisiz oldu! Yayinlama iptal edildi.
            popd
            if "%NO_PAUSE%"=="0" pause
            exit /b 1
        )
        echo.
    )
)

echo [1/7] NPM oturumu kontrol ediliyor...
call npm whoami >nul 2>&1
if not errorlevel 1 goto npm_logged_in

echo [!] NPM oturumu acik degil. Lutfen giris yapin:
call npm login
if errorlevel 1 (
    echo [HATA] NPM girisi basarisiz oldu.
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)

:npm_logged_in
for /f "delims=" %%u in ('call npm whoami') do set "NPM_USER=%%u"
echo [OK] NPM kullanicisi: %NPM_USER%
echo.

if "%BUMP_TYPE%"=="" set "BUMP_TYPE=%AUTO_NEXT_VER%"
if /i "%BUMP_TYPE%"=="auto" set "BUMP_TYPE=%AUTO_NEXT_VER%"
if /i "%BUMP_TYPE%"=="patch" set "BUMP_TYPE=%AUTO_NEXT_VER%"

if /i "%BUMP_TYPE%"=="deploy" (
    set "NEW_VER=%CURRENT_VER%"
    goto deploy_remote
)
if /i "%BUMP_TYPE%"=="none" (
    echo [2/7] Mevcut surum korunuyor: v%CURRENT_VER% ...
    goto version_ready
)

echo [2/7] Surum guncelleniyor: v%CURRENT_VER% -^> v%BUMP_TYPE% ...
call npm version %BUMP_TYPE% --no-git-tag-version
if errorlevel 1 (
    echo [HATA] Surum numarasi guncellenemedi.
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)

:version_ready
for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set "NEW_VER=%%v"
node -e "const fs=require('fs'),v=require('./package.json').version,d=new Date().toISOString().slice(0,10);if(fs.existsSync('README.md')){let r=fs.readFileSync('README.md','utf8');r=r.replace(/GanttGL v\d+\.\d+\.\d+/g,'GanttGL v'+v).replace(/version-\d+\.\d+\.\d+-/g,'version-'+v+'-');fs.writeFileSync('README.md',r);}for(const p of ['public/llms.txt','public/llms-full.txt']){if(fs.existsSync(p)){let l=fs.readFileSync(p,'utf8');l=l.replace(/GanttGL v\d+\.\d+\.\d+/g,'GanttGL v'+v);fs.writeFileSync(p,l);}}if(fs.existsSync('index.html')){let h=fs.readFileSync('index.html','utf8');h=h.replace(/\"softwareVersion\":\s*\"\d+\.\d+\.\d+\"/,'\"softwareVersion\": \"'+v+'\"');fs.writeFileSync('index.html',h);}if(fs.existsSync('public/sitemap.xml')){let s=fs.readFileSync('public/sitemap.xml','utf8');s=s.replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g,'<lastmod>'+d+'</lastmod>');fs.writeFileSync('public/sitemap.xml',s);}"
echo [OK] Yayinlanacak surum: v%NEW_VER%
echo.

echo [3/7] Demo ve kutuphane paketleri derleniyor: npm run build ...
call npm run build
if errorlevel 1 (
    echo [HATA] Derleme sirasinda hata olustu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)
echo [OK] Derleme basariyla tamamlandi.
echo.

echo [4/7] Paket NPM uzerinde yayinlaniyor: ganttgl@%NEW_VER% ...
call npm publish --access public
if errorlevel 1 (
    echo [HATA] npm publish basarisiz oldu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)
echo [OK] ganttgl@%NEW_VER% basariyla NPM'de yayinlandi!
echo.

echo [5/7] Git commit, etiket [v%NEW_VER%] ve origin push islemi yapiliyor...
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -m "chore: release v%NEW_VER%"
git tag -f "v%NEW_VER%"
git push origin main --tags
echo.

echo [6/7] GitHub Release [v%NEW_VER%] olusturuluyor...
where gh >nul 2>&1
if errorlevel 1 (
    echo [UYARI] GitHub CLI ^(gh^) bulunamadi.
) else (
    gh release view "v%NEW_VER%" >nul 2>&1
    if errorlevel 1 (
        gh release create "v%NEW_VER%" --title "v%NEW_VER%" --generate-notes --latest
        if errorlevel 1 (
            echo [UYARI] GitHub Release olusturulamadi; devam ediliyor...
        ) else (
            echo [OK] GitHub Release v%NEW_VER% olusturuldu!
        )
    ) else (
        echo [OK] GitHub Release v%NEW_VER% zaten mevcut.
    )
)
echo.

:deploy_remote
echo [7/7] ganttgl.truncgil.com sunucusuna SSH ile baglanip canli deploy yapiliyor...
ssh truncgil_ubuntu "/home/truncgil/web/ganttgl.truncgil.com/deploy.sh"
if errorlevel 1 (
    echo [HATA] ganttgl.truncgil.com uzaktan deploy islemi basarisiz oldu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)
echo [OK] ganttgl.truncgil.com basariyla guncellendi!

echo.
echo ============================================================================
echo   TAMAMLANDI: ganttgl@%NEW_VER% yayinlandi ve canliya alindi!
echo   Canli : https://ganttgl.truncgil.com
echo   NPM   : https://www.npmjs.com/package/ganttgl
echo   GitHub: https://github.com/umitunc/ganttgl
echo ============================================================================
popd
if "%NO_PAUSE%"=="0" pause
endlocal
