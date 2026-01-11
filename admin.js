const appointmentsDiv = document.getElementById('appointments');

async function loadAppointments() {
    appointmentsDiv.innerHTML = '';
    const res = await fetch('http://localhost:3000/appointments/admin');
    const appointments = await res.json();

    appointments.forEach(a => {
        const div = document.createElement('div');
        div.className = 'user-card';
        div.innerHTML = `
            <p>Student: ${a.student_number} | ${a.date} ${a.time} - ${a.status || 'pending'}</p>
            <button onclick="deleteAppointment(${a.id})">Delete</button>
        `;
        appointmentsDiv.appendChild(div);
    });
}

async function deleteAppointment(id) {
    await fetch(`http://localhost:3000/appointments/${id}`, { method: 'DELETE' });
    loadAppointments();
}

loadAppointments();
