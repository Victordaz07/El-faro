# Desde la raíz del repositorio con el parche ya aplicado.
$ErrorActionPreference = 'Stop'
function Invoke-CheckedBuild([string]$File, [string[]]$Arguments) {
    & $File @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Fallo en $File $Arguments ($LASTEXITCODE)" }
}
if (!(Test-Path 'src/jefesQA/index.ts') -or !(Test-Path 'android/gradle/wrapper/gradle-wrapper.jar')) {
    throw 'Se requiere el repo completo con parche y Gradle Wrapper.'
}
$old = $env:VITE_JEFES_QA
try {
    $env:VITE_JEFES_QA = '0'
    Invoke-CheckedBuild 'npm.cmd' @('test')
    Invoke-CheckedBuild 'node.exe' @('tests/jefesQA.cjs')
    Invoke-CheckedBuild 'npm.cmd' @('run','build')
    $env:VITE_JEFES_QA = '1'
    Invoke-CheckedBuild 'npm.cmd' @('run','android:sync')
    foreach ($boss in @('cangrejo','serpiente','titan')) {
        if (!(Get-ChildItem "android/app/src/main/assets/public/assets/$boss-*.js")) {
            throw "Falta el módulo $boss en Android"
        }
    }
    Push-Location android
    try { Invoke-CheckedBuild '.\gradlew.bat' @(':app:assembleDebug','--stacktrace') }
    finally { Pop-Location }
    $apk = Get-Item 'android/app/build/outputs/apk/debug/app-debug.apk'
    Get-FileHash -Algorithm SHA256 -Path $apk.FullName | Format-List
} finally { $env:VITE_JEFES_QA = $old }
