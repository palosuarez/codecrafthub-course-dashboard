/**
 * CodeCraftHub - Personal Learning Goal Tracker API
 * Desarrollo Prolijo para Proyecto Final IBM
 */
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const DATA_FILE = path.join(__dirname, '..', 'data', 'courses.json');
const PORT = 5000;
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(cors());
app.use(express.json());

// Persistencia de Datos
function loadCourses() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    return [];
  }
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data || '[]');
}

function saveCourses(courses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2));
}

// Endpoints CRUD
app.get('/api/courses', (req, res) => {
  res.json(loadCourses());
});

app.post('/api/courses', (req, res) => {
  const { name, description, target_date } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required' });
  }
  const courses = loadCourses();
  const newCourse = {
    id: courses.length > 0 ? Math.max(...courses.map((c) => c.id)) + 1 : 1,
    name,
    description,
    target_date: target_date || 'Not set',
    status: 'Not Started',
  };
  courses.push(newCourse);
  saveCourses(courses);
  res.status(201).json(newCourse);
});

app.put('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const courses = loadCourses();
  const index = courses.findIndex((c) => c.id === id);
  if (index === -1) return res.status(404).json({ error: 'Course not found' });

  courses[index] = { ...courses[index], ...req.body };
  saveCourses(courses);
  res.json(courses[index]);
});

app.delete('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let courses = loadCourses();
  const filtered = courses.filter((c) => c.id !== id);
  if (courses.length === filtered.length)
    return res.status(404).json({ error: 'Course not found' });

  saveCourses(filtered);
  res.json({ message: 'Course deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`🚀 CodeCraftHub API running at http://localhost:${PORT}`);
});
