const loginForm = document.getElementById('loginForm');
const errorDiv = document.getElementById('error');

loginForm.addEventListener('submit', async e => {
    e.preventDefault();

    const student_number = document.getElementById('student_number').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value.toLowerCase(); // lowercase

    if (!role) {
        errorDiv.textContent = "Please select a role!";
        return;
    }

    const res = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ student_number, password, role })
    });

    const data = await res.json();

    if (res.ok) {
        if (data.role !== role) {
            errorDiv.textContent = "Role does not match!";
            return;
        }

        if (data.role === 'student') window.location.href = `student.html?student_id=${data.id}`;
        if (data.role === 'admin') window.location.href = 'admin.html';
    } else {
        errorDiv.textContent = data.error;
    }
});
