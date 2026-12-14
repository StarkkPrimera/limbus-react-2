@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$key = Read-Host 'Elige clave local para admin (12 a 72 caracteres ASCII, sin espacios)' -AsSecureString; try { $env:LIMBUS_ADMIN_PASSWORD = [Net.NetworkCredential]::new('', $key).Password; if ($env:LIMBUS_ADMIN_PASSWORD -notmatch '^[!-~]{12,72}$') { throw 'Clave no valida. Ejecuta iniciar.cmd otra vez.' }; & .\mvnw.cmd spring-boot:run; exit $LASTEXITCODE } finally { Remove-Item Env:LIMBUS_ADMIN_PASSWORD -ErrorAction SilentlyContinue; $key.Dispose() }"
endlocal
