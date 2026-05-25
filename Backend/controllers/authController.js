require("dotenv").config();
const userModel = require("../models/User");
const jwt = require("jsonwebtoken");
const sendResetPasswordEmail = require("../utils/sendResetPasswordMail");
const bcrypt = require("bcryptjs");

const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const authController = {
  register: async (req, res) => {
    try {
      const { name, email, username, password } = req.body;
      
      // Input validation
      if (!name || !email || !username || !password) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      // Check if user already exists
      const existingUser = await userModel.findOne({ 
        $or: [{ email }, { username: username.toLowerCase() }] 
      });

      if (existingUser) {
        if (existingUser.email === email) {
          return res.status(400).json({ error: 'Email already exists' });
        }
        if (existingUser.username === username.toLowerCase()) {
          return res.status(400).json({ error: 'Username already taken' });
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Create user using standard Mongoose create
      const user = await userModel.create({
        name,
        email,
        username: username.toLowerCase(),
        password: hashedPassword
      });

      const token = generateToken(user);

      // Remove password from response
      const userResponse = { ...user.toObject() };
      delete userResponse.password;

      res.status(201).json({
        status: "success",
        message: "User created successfully",
        user: userResponse,
        token,
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(400).json({
        status: "error",
        error: error.message,
      });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Input validation
      if (!email || !password) {
        return res.status(400).json({
          status: "error",
          error: "Email and password are required",
        });
      }

      // Find user with password field included
      const user = await userModel.findOne({ email }).select('+password');
      
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: "User not found",
        });
      }

      // Debug logging
      console.log('Input password:', password);
      console.log('Stored hash:', user.password);
      
      // Compare passwords
      const isPasswordValid = await user.matchPassword(password);
      console.log('Password valid:', isPasswordValid);
      
      if (!isPasswordValid) {
        return res.status(400).json({
          status: "error",
          error: "Invalid password",
        });
      }

      const token = generateToken(user);
      
      // Remove password from response
      const userResponse = { ...user.toObject() };
      delete userResponse.password;

      res.status(200).json({
        status: "success",
        message: "User logged in successfully",
        data: userResponse,
        token,
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        status: "error",
        error: error.message,
      });
    }
  },
  forgotPassword: async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          status: "error",
          error: "Email is required",
        });
      }

      const resetCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      const resetPasswordToken = await bcrypt.hash(resetCode, 10);

      const user = await userModel.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: "User not found",
        });
      }

      user.resetPasswordToken = resetPasswordToken;
      user.resetPasswordExpires = Date.now() + 3600000;

      await user.save();
      sendResetPasswordEmail(email, resetCode);

      res.status(200).json({
        status: "success",
        message: "Password reset email sent",
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: error.message,
      });
    }
  },
  resetPassword: async (req, res) => {
    try {
      const { email, resetCode, newPassword } = req.body;

      if (!email || !resetCode || !newPassword) {
        return res.status(400).json({
          status: "error",
          error: "Email, reset code, and new password are required",
        });
      }

      const user = await userModel.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({
          status: "error",
          error: "User not found",
        });
      }

      const isResetCodeValid = await bcrypt.compare(
        resetCode,
        user.resetPasswordToken
      );
      if (!isResetCodeValid) {
        return res.status(400).json({
          status: "error",
          error: "Invalid reset code",
        });
      }

      user.password = await bcrypt.hash(newPassword, 10);
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;

      await user.save();

      res.status(200).json({
        status: "success",
        message: "Password reset successfully",
      });
    } catch (error) {
      res.status(400).json({
        status: "error",
        error: error.message,
      });
    }
  },

  checkUsernameAvailability : async (req, res) => {
    try {
      const { username } = req.params;
  
      // Basic validation
      if (!username || username.length < 3) {
        return res.json({
          available: false,
          message: 'Username must be at least 3 characters long',
        });
      }
  
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.json({
          available: false,
          message: 'Username can only contain letters, numbers, and underscores',
        });
      }
  
      const existingUser = await userModel.findOne({ username: username.toLowerCase() });
      console.log(existingUser);
      
      if (existingUser) {
        return res.json({
          available: false,
          message: 'Username is already taken',
        });
      }
  
      res.json({
        available: true,
        message: 'Username is available',
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  }

};

module.exports = authController;
