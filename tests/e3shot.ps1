param([string]$Spots, [string]$Page = "tests/e3shot.html", [string]$Out = "$env:TEMP\claude\e3", [int]$W = 1280, [int]$H = 800, [int]$Timeout = 150)
# Spots: "name|query;name|query" (query string for tests/e3shot.html)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $Out | Out-Null
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$port = 9333
$p = Start-Process $edge -PassThru -ArgumentList "--headless=new","--remote-debugging-port=$port","--user-data-dir=$env:TEMP\terra-e3cdp","--window-size=$W,$H","--hide-scrollbars","--ignore-gpu-blocklist","--disable-background-timer-throttling","--disable-renderer-backgrounding","about:blank"
try {
  $list = $null
  for ($i = 0; $i -lt 40 -and -not $list; $i++) { Start-Sleep -Milliseconds 300; try { $list = Invoke-RestMethod "http://127.0.0.1:$port/json/list" } catch {} }
  $wsUrl = ($list | Where-Object { $_.type -eq 'page' } | Select-Object -First 1).webSocketDebuggerUrl
  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(20)
  $ws.ConnectAsync([Uri]$wsUrl, [Threading.CancellationToken]::None).Wait()
  $script:id = 0
  function Send-Cdp($method, $params) {
    $script:id++; $myId = $script:id
    $msg = @{ id = $myId; method = $method; params = $params } | ConvertTo-Json -Depth 6 -Compress
    $bytes = [Text.Encoding]::UTF8.GetBytes($msg)
    $ws.SendAsync([ArraySegment[byte]]::new($bytes), 'Text', $true, [Threading.CancellationToken]::None).Wait()
    $buf = New-Object byte[] 1048576
    while ($true) {
      $ms = New-Object IO.MemoryStream
      do { $r = $ws.ReceiveAsync([ArraySegment[byte]]::new($buf), [Threading.CancellationToken]::None).Result; $ms.Write($buf, 0, $r.Count) } while (-not $r.EndOfMessage)
      $txt = [Text.Encoding]::UTF8.GetString($ms.ToArray())
      if ($txt -match ('^\{"id":' + $myId + ',')) { return ($txt | ConvertFrom-Json) }
    }
  }
  Send-Cdp 'Page.enable' @{} | Out-Null
  foreach ($s in $Spots.Split(';')) {
    if (-not $s) { continue }
    $name, $query = $s.Split('|', 2)
    Send-Cdp 'Page.navigate' @{ url = "http://localhost:8000/${Page}?$query" } | Out-Null
    $t0 = Get-Date; $title = ''
    while (((Get-Date) - $t0).TotalSeconds -lt $Timeout) {
      Start-Sleep 2
      $title = (Send-Cdp 'Runtime.evaluate' @{ expression = 'document.title'; returnByValue = $true }).result.result.value
      if ($title -like 'E3SHOT-DONE*') { break }
    }
    $png = (Send-Cdp 'Page.captureScreenshot' @{ format = 'png' }).result.data
    [IO.File]::WriteAllBytes("$Out\$name.png", [Convert]::FromBase64String($png))
    "$name : $title"
  }
} finally { try { $ws.Dispose() } catch {}; Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; Get-Process msedge -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like '*terra-e3cdp*' } | Stop-Process -Force -ErrorAction SilentlyContinue }
