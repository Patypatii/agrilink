import { Router } from 'express';
import { createNote, getNotes, getNoteById, deleteNote } from '../controllers/notes.js';

const router = Router();

router.post('/', createNote);
router.get('/', getNotes);
router.get('/:id', getNoteById);
router.delete('/:id', deleteNote);

export default router;
