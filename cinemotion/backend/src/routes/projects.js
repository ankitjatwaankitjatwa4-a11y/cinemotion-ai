const express = require('express')
const { v4: uuidv4 } = require('uuid')
const { authenticateToken } = require('./auth')

const router = express.Router()
const projects = new Map()

// GET /api/projects
router.get('/', authenticateToken, (req, res) => {
  const userProjects = [...projects.values()]
    .filter(p => p.userId === req.user.id)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  res.json({ projects: userProjects, total: userProjects.length })
})

// POST /api/projects
router.post('/', authenticateToken, (req, res) => {
  const { name, description } = req.body
  const project = {
    id: `proj_${uuidv4().slice(0, 8)}`,
    userId: req.user.id,
    name: name || 'Untitled Project',
    description: description || '',
    jobs: [],
    settings: req.body.settings || {},
    createdAt: new Date(),
    updatedAt: new Date()
  }
  projects.set(project.id, project)
  res.status(201).json(project)
})

// GET /api/projects/:id
router.get('/:id', authenticateToken, (req, res) => {
  const project = projects.get(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })
  if (project.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
  res.json(project)
})

// PATCH /api/projects/:id
router.patch('/:id', authenticateToken, (req, res) => {
  const project = projects.get(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })
  if (project.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
  Object.assign(project, req.body, { updatedAt: new Date() })
  projects.set(project.id, project)
  res.json(project)
})

// DELETE /api/projects/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const project = projects.get(req.params.id)
  if (!project) return res.status(404).json({ message: 'Project not found' })
  if (project.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
  projects.delete(req.params.id)
  res.json({ message: 'Project deleted' })
})

module.exports = router
