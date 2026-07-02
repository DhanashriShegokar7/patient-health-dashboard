const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
const API_KEY = 'Basic ' + btoa('coalition:skills-test');
let allPatients = []; // सगळे patients save करायला
let bpChartInstance = null;

async function init() {
  try {
    const response = await fetch(API_URL, {
      headers: { 'Authorization': API_KEY }
    });

    const patients = await response.json();
    allPatients = patients;
    const jessica = patients.find(p => p.name === 'Jessica Taylor');

    // Fill each section
    fillPatientList(patients, jessica);
    fillProfileCard(jessica);
    fillLabResults(jessica);
    fillDiagnosticList(jessica);
    fillBPChart(jessica);

  } catch (error) {
    console.error('Error:', error);
  }
}

// ── Left sidebar: list of all patients ──
function fillPatientList(patients, jessica) {
  const container = document.getElementById('patientList');

  container.innerHTML = patients.map(p => `
    <div class="patient-item ${p.name === jessica.name ? 'active' : ''}" onclick="selectPatient('${p.name}')">
      <img src="${p.profile_picture}" alt="${p.name}" />
      <div>
        <div class="patient-name">${p.name}</div>
        <div class="patient-meta">${p.gender}, ${p.age}</div>
      </div>
    </div>
  `).join('');
}

function selectPatient(name) {
  // 1️⃣ त्या नावाचा patient शोध
  const patient = allPatients.find(p => p.name === name);

  // 2️⃣ Active class update कर
  document.querySelectorAll('.patient-item').forEach(el => {
    el.classList.remove('active');
  });
  event.currentTarget.classList.add('active');

  // 3️⃣ सगळं update कर
  fillProfileCard(patient);
  fillLabResults(patient);
  fillDiagnosticList(patient);
  fillBPChart(patient);
}

// ── Right side: Jessica's profile card ──
function fillProfileCard(jessica) {
  const card = document.getElementById('profileCard');

  card.innerHTML = `
    <img src="${jessica.profile_picture}" alt="${jessica.name}" />
    <h3>${jessica.name}</h3>

    <div class="detail-row">
      <div>
        <div class="detail-label">Date of Birth</div>
        <div class="detail-value">${jessica.date_of_birth}</div>
      </div>
    </div>

    <div class="detail-row">
      <div>
        <div class="detail-label">Gender</div>
        <div class="detail-value">${jessica.gender}</div>
      </div>
    </div>

    <div class="detail-row">
      <div>
        <div class="detail-label">Contact</div>
        <div class="detail-value">${jessica.phone_number}</div>
      </div>
    </div>

    <div class="detail-row">
      <div>
        <div class="detail-label">Emergency Contact</div>
        <div class="detail-value">${jessica.emergency_contact}</div>
      </div>
    </div>

    <div class="detail-row">
      <div>
        <div class="detail-label">Insurance</div>
        <div class="detail-value">${jessica.insurance_type}</div>
      </div>
    </div>
  `;
}

function fillLabResults(jessica) {
  const list = document.getElementById('labList');

  list.innerHTML = jessica.lab_results.map(lab => `
    <li>
      <span>${lab}</span>
      <img class="download-icon" src="images/download.png" alt="Download">
      
    </li>
  `).join('');
}

// ── Center: Diagnostic table ──
function fillDiagnosticList(jessica) {
  const tbody = document.getElementById('diagBody');

  tbody.innerHTML = jessica.diagnostic_list.map(d => {
    const statusLower = d.status.toLowerCase();
    const badgeClass = statusLower === 'normal' ? 'badge-normal'
      : statusLower === 'abnormal' ? 'badge-abnormal'
        : 'badge-inconclusive';

    return `
      <tr>
        <td>${d.name}</td>
        <td>${d.description}</td>
        <td><span class="badge ${badgeClass}">${d.status}</span></td>
      </tr>
    `;
  }).join('');
}

// ── Center: Blood Pressure Chart ──
function fillBPChart(jessica) {
  if (bpChartInstance) {
    bpChartInstance.destroy();
  }
  const history = jessica.diagnosis_history.slice(0, 6).reverse();

  const labels = history.map(d => `${d.month} ${d.year}`);
  const systolic = history.map(d => d.blood_pressure.systolic.value);
  const diastolic = history.map(d => d.blood_pressure.diastolic.value);

  const ctx = document.getElementById('bpChart').getContext('2d');

  bpChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolic,
          borderColor: '#7b5ea7',
          backgroundColor: 'rgba(123,94,167,0.1)',
          pointBackgroundColor: '#7b5ea7',
          tension: 0.4,
          // fill: false,
        },
        {
          label: 'Diastolic',
          data: diastolic,
          borderColor: '#01b5b5',
          backgroundColor: 'rgba(1,181,181,0.1)',
          pointBackgroundColor: '#01b5b5',
          tension: 0.4,
          // fill: false,
        }
      ]
    },
    options: {
      
      // responsive: true,
      // plugins: {
      //   legend: { display: true }
      // },
      scales: {
        y: {
          min: 60,
          grid: { color: '#f0f0f0' }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}

init();
