const urlParams = new URLSearchParams(window.location.search);
const student_id = urlParams.get('student_id');
const form = document.getElementById('appointmentForm');
const appointmentsDiv = document.getElementById('appointments');

async function loadAppointments() {
    appointmentsDiv.innerHTML = '';
    const res = await fetch(`http://localhost:3000/appointments/student/${student_id}`);
    const appointments = await res.json();

    appointments.forEach(a => {
        const div = document.createElement('div');
        div.className = 'user-card';
        div.innerHTML = `
            <p>${a.date} ${a.time} - ${a.status || 'pending'}</p>
            <button onclick="deleteAppointment(${a.id})">Delete</button>
        `;
        appointmentsDiv.appendChild(div);
    });
}

form.addEventListener('submit', async e => {
    e.preventDefault();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const proof_registration = document.getElementById('proof_registration').files[0];
    const proof_residence = document.getElementById('proof_residence').files[0];

    const formData = new FormData();
    formData.append('student_id', student_id);
    formData.append('date', date);
    formData.append('time', time);
    if (proof_registration) formData.append('proof_registration', proof_registration);
    if (proof_residence) formData.append('proof_residence', proof_residence);

    await fetch('http://localhost:3000/appointments', {
        method: 'POST',
        body: formData
    });

    form.reset();
    loadAppointments();
});

async function deleteAppointment(id) {
    await fetch(`http://localhost:3000/appointments/${id}`, { method: 'DELETE' });
    loadAppointments();
}

loadAppointments();
