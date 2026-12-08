
const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET ALL TASKS FOR LOGGED-IN USER
router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM tasks
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        res.json({
            message: 'Tasks retrieved successfully!',
            tasks: result.rows
        });

    } catch (error) {
        console.error('Fetch tasks error:', error);

        res.status(500).json({
            message: 'Unable to retrieve tasks.'
        });
    }
});

// CREATE A NEW TASK
router.post('/', authMiddleware, async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            due_date
        } = req.body;

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required.'
            });
        }

        const validPriorities = ['low', 'medium', 'high'];
        const selectedPriority = priority || 'medium';

        if (!validPriorities.includes(selectedPriority)) {
            return res.status(400).json({
                message: 'Invalid task priority.'
            });
        }

        const result = await pool.query(
            `INSERT INTO tasks
             (user_id, title, description, priority, due_date)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                req.user.id,
                title.trim(),
                description || null,
                selectedPriority,
                due_date || null
            ]
        );

        res.status(201).json({
            message: 'Task created successfully!',
            task: result.rows[0]
        });

    } catch (error) {
        console.error('Create task error:', error);

        res.status(500).json({
            message: 'Unable to create task.'
        });
    }
});

// UPDATE AN EXISTING TASK
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            status,
            priority,
            due_date
        } = req.body;

        const validStatuses = ['todo', 'in_progress', 'completed'];
        const validPriorities = ['low', 'medium', 'high'];

        if (
            title !== undefined &&
            (typeof title !== 'string' || !title.trim())
        ) {
            return res.status(400).json({
                message: 'Task title cannot be empty.'
            });
        }

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid task status.'
            });
        }

        if (priority !== undefined && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: 'Invalid task priority.'
            });
        }

        const result = await pool.query(
            `UPDATE tasks
             SET title = CASE WHEN $1 THEN $2 ELSE title END,
                 description = CASE WHEN $3 THEN $4 ELSE description END,
                 status = CASE WHEN $5 THEN $6 ELSE status END,
                 priority = CASE WHEN $7 THEN $8 ELSE priority END,
                 due_date = CASE WHEN $9 THEN $10::date ELSE due_date END,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $11 AND user_id = $12
             RETURNING *`,
            [
                title !== undefined,
                title !== undefined ? title.trim() : null,

                description !== undefined,
                description === '' ? null : description,

                status !== undefined,
                status ?? null,

                priority !== undefined,
                priority ?? null,

                due_date !== undefined,
                due_date || null,

                id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        res.json({
            message: 'Task updated successfully!',
            task: result.rows[0]
        });

    } catch (error) {
        console.error('Update task error:', error);

        res.status(500).json({
            message: 'Unable to update task.'
        });
    }
});

// DELETE A TASK
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM tasks
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Task not found.'
            });
        }

        res.json({
            message: 'Task deleted successfully!'
        });

    } catch (error) {
        console.error('Delete task error:', error);

        res.status(500).json({
            message: 'Unable to delete task.'
        });
    }
});

module.exports = router;
