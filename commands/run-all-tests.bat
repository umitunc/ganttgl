@echo off
setlocal enabledelayedexpansion

pushd "%~dp0.."

set "NO_PAUSE=0"
set "WITH_COVERAGE=0"
set "FAILED=0"

:parse_args
if "%~1"=="" goto args_done
if /i "%~1"=="--no-pause" set "NO_PAUSE=1"
if /i "%~1"=="--ci" set "NO_PAUSE=1"
if /i "%~1"=="--coverage" set "WITH_COVERAGE=1"
shift
goto parse_args

:args_done
for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set "PKG_VER=%%v"

echo ============================================================================
echo   GanttGL v%PKG_VER% - Tum Testler ve Kalite Dogrulama Paketi
echo ============================================================================
echo   Mod: NO_PAUSE=%NO_PAUSE% ^| COVERAGE=%WITH_COVERAGE%
echo.

REM [1/5] Statik Analiz / Lint
echo [1/5] Statik analiz (oxlint) calistiriliyor: npm run lint ...
call npm run lint
if errorlevel 1 (
    echo [HATA] Lint kontrolu basarisiz oldu!
    set "FAILED=1"
    goto finish
)
echo [OK] Lint kontrolu basarili.
echo.

REM [2/5] TypeScript Tip Kontrolu (App + Lib)
echo [2/5] TypeScript tip kontrolu calistiriliyor (app + lib)...
call npx tsc -b --noEmit
if errorlevel 1 (
    echo [HATA] App TypeScript tip kontrolu basarisiz oldu!
    set "FAILED=1"
    goto finish
)
call npx tsc -p tsconfig.lib.json --noEmit
if errorlevel 1 (
    echo [HATA] Kutuphane TypeScript tip kontrolu basarisiz oldu!
    set "FAILED=1"
    goto finish
)
echo [OK] TypeScript tip kontrolu basarili.
echo.

REM [3/5] Birim ve Bilesen Testleri (Vitest)
if "%WITH_COVERAGE%"=="1" (
    echo [3/5] Vitest testleri + kapsam raporu calistiriliyor...
    call npm run test:coverage
) else (
    echo [3/5] Vitest testleri calistiriliyor: npm test ...
    call npm test
)
if errorlevel 1 (
    echo [HATA] Vitest testleri basarisiz oldu!
    set "FAILED=1"
    goto finish
)
echo [OK] Tum Vitest testleri gecti.
echo.

REM [4/5] Tam Uretim Derlemesi (Demo + Lib)
echo [4/5] Tam uretim derlemesi calistiriliyor: npm run build ...
call npm run build
if errorlevel 1 (
    echo [HATA] Uretim derlemesi basarisiz oldu!
    set "FAILED=1"
    goto finish
)
echo [OK] Demo ve kutuphane derlemeleri basarili.
echo.

REM [5/5] CLI Doctor ve Paket Butunlugu
echo [5/5] CLI doctor ve npm pack dogrulamasi calistiriliyor...
call npm run doctor
if errorlevel 1 (
    echo [HATA] CLI doctor kontrolu basarisiz oldu!
    set "FAILED=1"
    goto finish
)
call npm run pack:check >nul
if errorlevel 1 (
    echo [HATA] npm pack --dry-run basarisiz oldu!
    set "FAILED=1"
    goto finish
)
echo [OK] CLI ve paket butunlugu dogrulandi.
echo.

:finish
echo ============================================================================
if "%FAILED%"=="0" (
    echo   [BASARILI] GanttGL v%PKG_VER% tum kalite ve test kapilarindan gecti!
) else (
    echo   [BASARISIZ] Test paketinde hata olustu! Lutfen yukaridaki ciktiyi inceleyin.
)
echo ============================================================================
popd
if "%NO_PAUSE%"=="0" pause
exit /b %FAILED%
