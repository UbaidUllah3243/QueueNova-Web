param([string]$Target = 'C:\Users\User\Downloads\QueueNova_Web_Complete\QueueNova-Web')
$ErrorActionPreference = 'Stop'
$Target = (Resolve-Path -LiteralPath $Target).Path
$source = $PSScriptRoot
if ($source -eq $Target) { throw 'Extract the migration ZIP into a separate folder first.' }
$package = Get-Content -LiteralPath (Join-Path $Target 'package.json') -Raw | ConvertFrom-Json
if ($package.name -ne 'queuenova-web') { throw 'Target is not the QueueNova Web project.' }
$branch = & git -C $Target branch --show-current
if ($LASTEXITCODE -ne 0 -or $branch -ne 'react-migration') { throw 'Switch the existing Web repository to the react-migration branch before applying.' }
$dirty = & git -C $Target status --porcelain
if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'The target Git working tree is not clean. Review git status before applying.' }
if (!(Test-Path -LiteralPath (Join-Path $Target '.env'))) { throw 'The target .env is missing. Restore your existing local configuration before migration.' }
foreach ($file in @('package.json','.gitignore','vite.config.mjs','tailwind.config.cjs','server/server.js','README.md','setup.bat','REACT-MIGRATION.md','Apply-React-Migration.ps1')) {
    Copy-Item -LiteralPath (Join-Path $source $file) -Destination (Join-Path $Target $file) -Force
}
foreach ($folder in @('client','docs')) {
    Copy-Item -LiteralPath (Join-Path $source $folder) -Destination $Target -Recurse -Force
}
# Remove only the six known obsolete vanilla frontend files. No database, .env, Git or other files are touched.
foreach ($file in @('public/index.html','public/js/app.js','public/js/core.js','public/js/icons.js','public/js/public.js','public/js/workspace.js')) {
    $obsolete = Join-Path $Target $file
    if (Test-Path -LiteralPath $obsolete) { Remove-Item -LiteralPath $obsolete -Force }
}
Write-Host 'React source migration applied. Your .env, database, Git history and existing lockfile were preserved.' -ForegroundColor Green
Write-Host 'From the target directory run npm.cmd install, npm.cmd run build, npm.cmd test, npm.cmd run test:frontend, npm.cmd audit, then npm.cmd start.'
