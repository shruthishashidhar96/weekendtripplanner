
import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/expense.model.js';
import Trip from '../models/trip.model.js';

const router = express.Router();

// GET all expenses for a trip
router.get('/trips/:tripId/expenses', async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.isValidObjectId(tripId)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const expenses = await Expense.find({ tripId }).sort({ date: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch expenses' });
  }
});

// CREATE an expense
router.post('/trips/:tripId/expenses', async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.isValidObjectId(tripId)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const expense = await Expense.create({
      ...req.body,
      tripId
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE an expense
router.delete('/expenses/:expenseId', async (req, res) => {
  try {
    const { expenseId } = req.params;

    if (!mongoose.isValidObjectId(expenseId)) {
      return res.status(400).json({ message: 'Invalid expense ID' });
    }

    const expense = await Expense.findByIdAndDelete(expenseId);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete expense' });
  }
});

export default router;
