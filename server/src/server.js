import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import expenseRoutes from './routes/expense.routes.js';

import Trip from './models/trip.model.js';

console.log(
  'MongoDB URI loaded:',
  process.env.MONGODB_URI ? 'YES' : 'NO'
);
const app = express();

app.use(cors({
  origin: 'http://localhost:4200'
}));

app.use(express.json());
app.use('/api', expenseRoutes);

// GET all trips
app.get('/api/trips', async (req, res) => {

  try {

    const trips = await Trip.find().sort({ createdAt: -1 });

    res.json(trips.map(trip => ({
      ...trip.toObject(),
      id: trip._id.toString()
    })));

  } catch (error) {

    res.status(500).json({
      message: 'Unable to fetch trips'
    });

  }

});


// POST create a new trip
app.post('/api/trips', async (req, res) => {

  try {

    const {
      title,
      destination,
      startDate,
      endDate,
      budget,
      description
    } = req.body;

    if (
      !title?.trim() ||
      !destination?.trim() ||
      !startDate ||
      !endDate ||
      budget === undefined
    ) {

      return res.status(400).json({
        message: 'Please provide all required trip details'
      });

    }

    if (new Date(endDate) < new Date(startDate)) {

      return res.status(400).json({
        message: 'End date cannot be before start date'
      });

    }

    const newTrip = await Trip.create({
      title,
      destination,
      startDate,
      endDate,
      budget,
      description
    });

    res.status(201).json({
      ...newTrip.toObject(),
      id: newTrip._id.toString()
    });

  } catch (error) {

    console.error('Error creating trip:', error);

    res.status(500).json({
      message: 'Unable to create trip'
    });

  }



});

  // GET one trip by ID
app.get('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check whether the ID is a valid MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      });
    }

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    res.json({
      ...trip.toObject(),
      id: trip._id.toString()
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch trip',
      error: error.message
    });
  }
});


// UPDATE a trip
app.put('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTrip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    res.json({
      ...updatedTrip.toObject(),
      id: updatedTrip._id.toString()
    });

  } catch (error) {
    console.error('Update trip error:', error);

    res.status(500).json({
      message: 'Failed to update trip'
    });
  }
});


// DELETE a trip
app.delete('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      });
    }

    const deletedTrip = await Trip.findByIdAndDelete(id);

    if (!deletedTrip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    res.json({
      message: 'Trip deleted successfully'
    });

  } catch (error) {
    console.error('Delete trip error:', error);

    res.status(500).json({
      message: 'Failed to delete trip'
    });
  }
});
// Start server after database connection
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {

    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });

  })
  .catch((error) => {

    console.error('MongoDB connection failed:', error.message);

  });