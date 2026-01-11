// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcrypt');
const fileUpload = require('express-fileupload');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(fileUpload());
app.use(express.static(__dirname));

const PORT = 3000;

// --- LOGIN ---
app.post('/login', async (req, res) => {
    try {
        let { student_number, password, role } = req.body;

        student_number = student_number.trim();
        role = role.trim().toLowerCase(); // force lowercase

        const [rows] = await db.execute(
            'SELECT * FROM users WHERE (student_number=? OR username=?) AND role=?',
            [student_number, student_number, role]
        );

        if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials or role' });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        res.json({ id: user.id, student_number: user.student_number, username: user.username, role: user.role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- CREATE APPOINTMENT ---
app.post('/appointments', async (req, res) => {
    const { student_id, date, time } = req.body;
    const registration = req.files?.proof_registration;
    const residence = req.files?.proof_residence;

    if (!student_id || !date || !time) return res.status(400).json({ error: 'Missing required fields' });

    // Check working hours
    const appointmentHour = parseInt(time.split(':')[0]);
    if (appointmentHour < 8 || appointmentHour >= 16) return res.status(400).json({ error: 'Appointment must be between 08:00 and 16:00' });

    try {
        let regPath = registration ? `uploads/${Date.now()}_${registration.name}` : null;
        let resPath = residence ? `uploads/${Date.now()}_${residence.name}` : null;

        if (registration) await registration.mv(path.join(__dirname, regPath));
        if (residence) await residence.mv(path.join(__dirname, resPath));

        const [result] = await db.execute(
            'INSERT INTO appointments (student_id, date, time, proof_registration, proof_residence) VALUES (?, ?, ?, ?, ?)',
            [student_id, date, time, regPath, resPath]
        );
        res.json({ id: result.insertId, date, time, status: 'pending' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- READ APPOINTMENTS ---
app.get('/appointments/student/:student_id', async (req, res) => {
    const { student_id } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM appointments WHERE student_id=?', [student_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/appointments/admin', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT a.*, u.student_number, u.username FROM appointments a JOIN users u ON a.student_id=u.id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- UPDATE APPOINTMENT ---
app.put('/appointments/:id', async (req, res) => {
    const { id } = req.params;
    const { student_id, date, time, status } = req.body;

    if (time) {
        const hour = parseInt(time.split(':')[0]);
        if (hour < 8 || hour >= 16) return res.status(400).json({ error: 'Appointment must be between 08:00 and 16:00' });
    }

    try {
        await db.execute(
            'UPDATE appointments SET student_id=COALESCE(?, student_id), date=COALESCE(?, date), time=COALESCE(?, time), status=COALESCE(?, status) WHERE id=?',
            [student_id, date, time, status, id]
        );
        res.json({ message: 'Appointment updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- DELETE APPOINTMENT ---
app.delete('/appointments/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.execute('DELETE FROM appointments WHERE id=?', [id]);
        res.json({ message: 'Appointment deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
