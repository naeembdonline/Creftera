$conn=Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if($conn){ Stop-Process -Id ($conn | Select-Object -First 1 -ExpandProperty OwningProcess) -Force }

$dev=Start-Process -FilePath npm.cmd -ArgumentList 'run','dev' -WorkingDirectory 'F:\Task\Creftera' -RedirectStandardOutput 'F:\Task\Creftera\dev-e2e.log' -RedirectStandardError 'F:\Task\Creftera\dev-e2e.err.log' -WindowStyle Hidden -PassThru
Start-Sleep -Seconds 7

$isUp = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if(-not $isUp){
  Write-Output 'DEV_START=FAIL'
  Stop-Process -Id $dev.Id -Force
  exit 1
}
Write-Output 'DEV_START=PASS'

$body=@{name='Final E2E Order';phone='01712345670';address='Dhaka E2E';area='ঢাকা সিটি';productKey='8inch'} | ConvertTo-Json
$post=Invoke-WebRequest -Uri 'http://localhost:3000/api/orders' -Method POST -ContentType 'application/json' -Body $body -UseBasicParsing
Write-Output ('POST_STATUS=' + $post.StatusCode)
$postJson=$post.Content | ConvertFrom-Json
Write-Output ('POST_PRICING=' + $postJson.productPrice + ',' + $postJson.deliveryCharge + ',' + $postJson.totalAmount)

try { Invoke-WebRequest -Uri 'http://localhost:3000/api/orders' -UseBasicParsing | Out-Null; $getStatus=200 } catch { $getStatus=$_.Exception.Response.StatusCode.value__ }
Write-Output ('GET_UNAUTH_STATUS=' + $getStatus)

try { Invoke-WebRequest -Uri 'http://localhost:3000/api/orders/test-order-id' -Method PATCH -ContentType 'application/json' -Body '{"status":"confirmed"}' -UseBasicParsing | Out-Null; $patchStatus=200 } catch { $patchStatus=$_.Exception.Response.StatusCode.value__ }
Write-Output ('PATCH_UNAUTH_STATUS=' + $patchStatus)

try { Invoke-WebRequest -Uri 'http://localhost:3000/api/orders/test-order-id' -Method DELETE -UseBasicParsing | Out-Null; $deleteStatus=200 } catch { $deleteStatus=$_.Exception.Response.StatusCode.value__ }
Write-Output ('DELETE_UNAUTH_STATUS=' + $deleteStatus)

Stop-Process -Id $dev.Id -Force
