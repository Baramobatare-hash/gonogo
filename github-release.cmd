@echo off
chcp 65001 >nul
rem Загрузить код GoNoGo на GitHub и выпустить версию из package.json.
rem По тегу GitHub сам соберёт установщик и опубликует его в Releases за 5-10 минут.
cd /d "%~dp0"
set WEB=https://github.com/Baramobatare-hash/gonogo
set REPO=https://Baramobatare-hash@github.com/Baramobatare-hash/gonogo.git
set LOG=%~dp0github-release.log
echo === %date% %time% === > "%LOG%"

where git >nul 2>&1 || (echo Git не найден. Установите Git: https://git-scm.com & echo git not found >> "%LOG%" & pause & exit /b 1)
set VER=
for /f "usebackq delims=" %%v in (`powershell -NoProfile -Command "(Get-Content 'package.json' -Raw -Encoding UTF8 | ConvertFrom-Json).version"`) do set VER=%%v
if "%VER%"=="" (echo Не удалось прочитать версию из package.json & echo no version >> "%LOG%" & pause & exit /b 1)
echo Версия: %VER%
echo version %VER% >> "%LOG%"

if not exist ".git" (
  git init >> "%LOG%" 2>&1
  git symbolic-ref HEAD refs/heads/main >> "%LOG%" 2>&1
)
git remote get-url origin >nul 2>&1 && git remote set-url origin %REPO% || git remote add origin %REPO%
git config user.name >nul 2>&1 || git config user.name "Baramobatare-hash"
git config user.email >nul 2>&1 || git config user.email "Baramobatare-hash@users.noreply.github.com"
git add -A >> "%LOG%" 2>&1
git diff --cached --quiet || git commit -m "GoNoGo %VER%" >> "%LOG%" 2>&1

echo Проверяю репозиторий на GitHub (если откроется окно входа, войдите)...
git ls-remote origin >> "%LOG%" 2>&1
if not errorlevel 1 goto have
echo.
echo Репозитория gonogo ещё нет. Сейчас откроется страница GitHub.
echo Нажмите на ней зелёную кнопку Create repository и ничего больше не меняйте:
echo имя gonogo, доступ Public, без README. Потом вернитесь сюда.
start "" "https://github.com/new?name=gonogo&visibility=public"
pause
git ls-remote origin >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ОШИБКА: репозиторий не найден. Проверьте, что он создан в аккаунте Baramobatare-hash, и запустите файл ещё раз.
  echo REPO NOT FOUND >> "%LOG%"
  pause
  exit /b 1
)

:have
git fetch origin main >> "%LOG%" 2>&1
git rev-parse --verify -q origin/main >nul 2>&1 || goto push
git merge --no-edit --allow-unrelated-histories origin/main >> "%LOG%" 2>&1
if errorlevel 1 (
  git merge --abort >> "%LOG%" 2>&1
  echo ОШИБКА: изменения здесь и на GitHub затрагивают одни и те же строки. Подробности в github-release.log
  echo MERGE CONFLICT >> "%LOG%"
  pause
  exit /b 1
)

:push
if not exist ".github\workflows\release.yml" (
  echo Не хватает файла сборки. Откройте архив GoNoGo-src-%VER%.zip и перетащите из него папку .github в эту папку.
  echo Потом запустите этот файл ещё раз.
  echo NO WORKFLOW >> "%LOG%"
  pause
  exit /b 1
)
echo Загружаю код...
git push -u origin main >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ОШИБКА: код не загрузился. Подробности в github-release.log
  echo PUSH FAILED >> "%LOG%"
  pause
  exit /b 1
)
echo PUSH OK >> "%LOG%"

git ls-remote --exit-code --tags origin "refs/tags/v%VER%" >nul 2>&1 && (
  echo Код обновлён. Версия %VER% уже выпущена: чтобы выпустить новую, поменяйте version в package.json.
  echo TAG EXISTS >> "%LOG%"
  pause
  exit /b 0
)
git rev-parse -q --verify "refs/tags/v%VER%" >nul 2>&1 || git tag -a "v%VER%" -m "GoNoGo %VER%" >> "%LOG%" 2>&1
git push origin "v%VER%" >> "%LOG%" 2>&1
if errorlevel 1 (
  echo ОШИБКА: версия не отправлена. Подробности в github-release.log
  echo TAG PUSH FAILED >> "%LOG%"
) else (
  echo Готово. Через 5-10 минут установщик появится здесь:
  echo %WEB%/releases
  echo TAG PUSH OK >> "%LOG%"
)
pause
