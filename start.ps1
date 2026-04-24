# Start Shopwave Development Environment

Write-Host "Starting Shopwave..." -ForegroundColor Green

# Start Next.js in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Raymond\Desktop\cococart-clone\cococart-clone'; npm run dev"

# Wait for Next.js to start
Start-Sleep -Seconds 3

# Start Cloudflare tunnel and capture URL
Write-Host "Starting Cloudflare tunnel..." -ForegroundColor Yellow
$tunnel = Start-Process powershell -ArgumentList "-NoExit", "-Command", "& 'C:\Program Files (x86)\cloudflared\cloudflared.exe' tunnel --url http://localhost:3000 2>&1 | Tee-Object -FilePath 'C:\Users\Raymond\Desktop\cococart-clone\cococart-clone\tunnel.log'" -PassThru

# Wait for tunnel URL
Write-Host "Waiting for tunnel URL..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

# Read tunnel URL from log
$log = Get-Content "C:\Users\Raymond\Desktop\cococart-clone\cococart-clone\tunnel.log" -Raw
$url = [regex]::Match($log, 'https://[a-z0-9-]+\.trycloudflare\.com').Value

if ($url) {
  Write-Host "Tunnel URL: $url" -ForegroundColor Cyan
  
  # Register Telegram webhook
  Write-Host "Registering Telegram webhook..." -ForegroundColor Yellow
  $webhookUrl = "https://api.telegram.org/bot8583636919:AAHwqMUDWXX_TboY5PYUbElbh-5BkmJupzo/setWebhook?url=$url/api/telegram/webhook"
  $response = Invoke-WebRequest -Uri $webhookUrl -Method GET -UseBasicParsing
  Write-Host "Webhook registered: $($response.Content)" -ForegroundColor Green
} else {
  Write-Host "Could not detect tunnel URL. Please register webhook manually." -ForegroundColor Red
}

Write-Host "Shopwave is ready!" -ForegroundColor Green
Write-Host "App: http://localhost:3000" -ForegroundColor Cyan