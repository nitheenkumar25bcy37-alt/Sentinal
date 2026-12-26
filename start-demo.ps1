$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Open Docker Desktop, then reopen PowerShell so the Docker CLI is on PATH.'
}
docker info --format '{{.ServerVersion}}' | Out-Null
if ($LASTEXITCODE -ne 0) {
    throw 'Docker Engine is unavailable. Start Docker Desktop, wait for Engine running, and retry.'
}
if (-not (Test-Path -LiteralPath '.env')) {
    $template = Get-Content -LiteralPath '.env.example' -Raw
    foreach ($name in @('POSTGRES_PASSWORD','APP_PASSWORD')) {
        $bytes = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        $rng.GetBytes($bytes)
        $rng.Dispose()
        $password = [BitConverter]::ToString($bytes).Replace('-','')
        $template = $template.Replace("$name=", "$name=$password")
    }
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot '.env'),$template)
}
docker compose config --quiet
if ($LASTEXITCODE -ne 0) { throw 'Check the Compose configuration and .env values.' }
# Keep the large Node download separate from pip on slow connections.
foreach ($service in @('api','migrate','web')) {
    Write-Output "Building $service..."
    docker compose build $service
    if ($LASTEXITCODE -ne 0) {
        throw "Build failed for $service. Check the first error above. Retry this script to reuse cached downloads."
    }
}
docker compose up --no-build -d
if ($LASTEXITCODE -ne 0) { throw 'Startup failed. Check docker compose logs --tail 40 db migrate api web.' }
foreach ($url in @('http://127.0.0.1:8000/api/v1/ready','http://127.0.0.1:3000/')) {
    $deadline = [DateTime]::UtcNow.AddSeconds(90)
    do {
        try {
            $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 5
            if ($response.StatusCode -eq 200) { break }
        } catch {
            Write-Verbose "Waiting for $url"
        }
        if ([DateTime]::UtcNow -ge $deadline) {
            docker compose ps -a
            throw "Timed out waiting for $url. Check docker compose logs --tail 40 api web."
        }
        Start-Sleep -Seconds 2
    } while ($true)
}
Write-Output 'Open http://localhost:3000 and select Explore Demo.'
