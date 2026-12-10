const express = require('express');
const path = require('path');
const validateTask = require('./lib/validateTask');
const { version } = require('./package.json');

const app = express();
const tasks = [];
let nextId = 1;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version,
    uptime: Math.round(process.uptime())
  });
});

app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const errors = validateTask(req.body);
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const task = {
    id: nextId++,
    title: req.body.title.trim(),
    done: false,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find((item) => item.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (!req.body || typeof req.body.done !== 'boolean') {
    return res.status(400).json({ errors: ['done must be a boolean'] });
  }

  task.done = req.body.done;
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks.splice(index, 1);
  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong' });
});

module.exports = app;
