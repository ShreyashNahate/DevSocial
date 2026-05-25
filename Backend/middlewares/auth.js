// middlewares/auth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();
const User = require('../models/User'); // Assuming your User model path

const authenticateUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or malformed' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user details from DB and attach to req.user
    const user = await User.findById(decoded.id).select('name avatar username verified');
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = {
      userId: user._id.toString(), // Ensure it's a string
      name: user.name,
      avatar: user.avatar,
      handle: user.username,
      verified: user.verified,
    };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = { authenticateUser };
