
const Hostel = require('../models/hostel');

exports.getHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ isActive: true })
      .select('_id name code')
      .sort({ name: 1 });

    res.status(200).json({ hostels });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch hostels'
    });
  }
};
