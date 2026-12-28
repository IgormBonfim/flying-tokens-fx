# Gera dist\module.json e dist\module.zip para anexar a uma release do GitHub.
# Uso: .\empacotar.ps1 -Repositorio usuario/flying-tokens-fx
# A tag da release deve ser igual ao campo "version" do module.json.
param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[\w.-]+/[\w.-]+$')]
    [string]$Repositorio
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null

$manifesto = Get-Content (Join-Path $PSScriptRoot 'module.json') -Raw -Encoding utf8 | ConvertFrom-Json
$pagina = "https://github.com/$Repositorio"
$enderecos = [ordered]@{
    url      = $pagina
    manifest = "$pagina/releases/latest/download/module.json"
    download = "$pagina/releases/download/$($manifesto.version)/module.zip"
    readme   = "$pagina#readme"
    bugs     = "$pagina/issues"
    license  = "$pagina/blob/HEAD/LICENSE"
}
foreach ($campo in $enderecos.Keys) {
    $manifesto | Add-Member -NotePropertyName $campo -NotePropertyValue $enderecos[$campo] -Force
}

$saida = Join-Path $dist 'module.json'
$semBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($saida, ($manifesto | ConvertTo-Json -Depth 10), $semBom)

# Os nomes dentro do zip usam "/", para funcionar também em servidores Linux.
$zip = Join-Path $dist 'module.zip'
if (Test-Path $zip) { Remove-Item $zip }
$arquivo = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
try {
    $itens = @{ 'module.json' = $saida }
    foreach ($nome in 'main.js', 'lang/en.json', 'lang/pt-BR.json', 'README.md', 'LICENSE') {
        $itens[$nome] = Join-Path $PSScriptRoot $nome
    }
    foreach ($nome in $itens.Keys) {
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arquivo, $itens[$nome], $nome) | Out-Null
    }
}
finally {
    $arquivo.Dispose()
}

Write-Host "Pronto: $dist (versão $($manifesto.version))"
