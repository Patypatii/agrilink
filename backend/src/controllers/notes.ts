import { Request, Response } from 'express';
import FieldNote from '../models/FieldNote.js';
import ImageKit from 'imagekit';
import dotenv from 'dotenv';

dotenv.config();

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || '',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || '',
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || '',
});

export const createNote = async (req: Request, res: Response) => {
  try {
    const { text, category, image, location } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Note text is required' });
    }

    let imageUrl = image;
    let imageFileId = undefined;

    // If image is provided, upload to ImageKit
    if (image && (image.startsWith('data:image') || image.startsWith('http'))) {
      try {
        const uploadResponse = await imagekit.upload({
          file: image, 
          fileName: `field_note_${Date.now()}.jpg`,
          folder: '/field-notes'
        });
        imageUrl = uploadResponse.url;
        imageFileId = uploadResponse.fileId;
      } catch (uploadError) {
        console.warn('Image upload failed, falling back to original value:', uploadError);
      }
    }

    const newNote = new FieldNote({
      text,
      category,
      image: imageUrl,
      imageFileId,
      location,
    });

    await newNote.save();
    console.log('New Field Note saved to DB:', newNote._id);

    res.status(201).json({ message: 'Note saved successfully', note: newNote });
  } catch (error) {
    console.error('Failed to save field note:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getNotes = async (req: Request, res: Response) => {
  try {
    const notes = await FieldNote.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
};

export const getNoteById = async (req: Request, res: Response) => {
  try {
    const note = await FieldNote.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch note' });
  }
};

export const deleteNote = async (req: Request, res: Response) => {
  try {
    const note = await FieldNote.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    // Delete image from ImageKit if it exists
    if (note.imageFileId) {
      try {
        await imagekit.deleteFile(note.imageFileId);
        console.log('Deleted image from ImageKit:', note.imageFileId);
      } catch (err) {
        console.warn('Failed to delete image from ImageKit:', err);
      }
    }

    await FieldNote.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
};
