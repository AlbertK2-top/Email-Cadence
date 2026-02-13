Demo: Email Cadence Monorepo

1) Install dependencies at repo root:

```powershell
npm install
```

2) Start Temporal (if you want real Temporal-backed flows):

```powershell
git clone https://github.com/temporalio/docker-compose.git
cd docker-compose
docker compose up -d
```

3) Set env and start dev servers (PowerShell):

```powershell
$env:TEMPORAL_CONNECTION='127.0.0.1:7233'
$env:TEMPORAL_NAMESPACE='default'
$env:TASK_QUEUE='email-cadence'
npm run dev
```

4) API examples (PowerShell):

```powershell
# create cadence
Invoke-RestMethod -Method Post -Uri http://localhost:3333/cadences -ContentType 'application/json' -Body '{"id":"cad_123","name":"Welcome","steps":[{"id":"1","type":"SEND_EMAIL","subject":"Welcome","body":"Hi"},{"id":"2","type":"WAIT","seconds":5},{"id":"3","type":"SEND_EMAIL","subject":"Follow","body":"Hey"}]}'

# start enrollment
$en = Invoke-RestMethod -Method Post -Uri http://localhost:3333/enrollments -ContentType 'application/json' -Body '{"cadenceId":"cad_123","contactEmail":"x@test.com"}'
$en.id

# poll
Invoke-RestMethod http://localhost:3333/enrollments/$($en.id)

# update in-flight
Invoke-RestMethod -Method Post -Uri http://localhost:3333/enrollments/$($en.id)/update-cadence -ContentType 'application/json' -Body '{"steps":[{"id":"u1","type":"SEND_EMAIL","subject":"Updated","body":"Updated body"}]}'
```

5) Web UI: open http://localhost:3000 (or 3001) and use the JSON editor.
