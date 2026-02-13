import React, { useEffect, useState } from 'react';

export default function Home() {
  const [cadenceJson, setCadenceJson] = useState(`{
  "id": "cad_123",
  "name": "Welcome Flow",
  "steps": [
    { "id": "1", "type": "SEND_EMAIL", "subject": "Welcome", "body": "Hello there" },
    { "id": "2", "type": "WAIT", "seconds": 10 },
    { "id": "3", "type": "SEND_EMAIL", "subject": "Follow up", "body": "Checking in" }
  ]
}`);
  const [enrollmentId, setEnrollmentId] = useState('');
  const [status, setStatus] = useState<any>(null);

  async function createCadence() {
    const payload = JSON.parse(cadenceJson);
    await fetch('http://localhost:3333/cadences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    alert('Cadence created');
  }

  async function startEnrollment() {
    const payload = JSON.parse(cadenceJson);
    const cadenceId = payload.id;
    const res = await fetch('http://localhost:3333/enrollments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cadenceId, contactEmail: 'test@example.com' }) });
    const data = await res.json();
    setEnrollmentId(data.id);
  }

  async function pollStatus() {
    if (!enrollmentId) return;
    const res = await fetch(`http://localhost:3333/enrollments/${enrollmentId}`);
    const data = await res.json();
    setStatus(data);
  }

  useEffect(() => {
    const iv = setInterval(pollStatus, 2000);
    return () => clearInterval(iv);
  }, [enrollmentId]);

  async function updateInFlight() {
    if (!enrollmentId) return alert('Start an enrollment first');
    const payload = JSON.parse(cadenceJson);
    const steps = payload.steps;
    await fetch(`http://localhost:3333/enrollments/${enrollmentId}/update-cadence`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ steps }) });
    alert('Update sent');
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Email Cadence Editor</h1>
      <textarea value={cadenceJson} onChange={e => setCadenceJson(e.target.value)} rows={18} cols={80} />
      <div style={{ marginTop: 10 }}>
        <button onClick={createCadence}>Create Cadence</button>
        <button onClick={startEnrollment} style={{ marginLeft: 10 }}>Start Enrollment</button>
        <button onClick={updateInFlight} style={{ marginLeft: 10 }}>Update In-Flight</button>
      </div>
      <div style={{ marginTop: 20 }}>
        <strong>Enrollment ID:</strong> {enrollmentId}
        <pre>{JSON.stringify(status, null, 2)}</pre>
      </div>
    </div>
  );
}
