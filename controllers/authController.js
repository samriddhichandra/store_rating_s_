const { User } = require('../models');
const jwt = require('jsonwebtoken');

// Helper to sign JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Custom Password Validator mapping your strict criteria
const validatePasswordStructure = (password) => {
  if (password.length < 8 || password.length > 16) return false;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasUpperCase && hasSpecialChar;
};

// @desc    Register a Normal User
// @route   POST /api/auth/signup
const registerUser = async (req, res) => {
  try {
    const { name, email, address, password } = req.body;

    // 1. Enforce strict coding challenge password rule explicitly
    if (!validatePasswordStructure(password)) {
      return res.status(400).json({ 
        message: "Password must be 8-16 characters, including at least one uppercase letter and one special character." 
      });
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: "This email address is already registered." });
    }

    // 3. Create User (Role defaults strictly to 'Normal' for open public signup)
    const user = await User.create({
      name,
      email,
      address,
      password,
      role: 'Normal'
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// @desc    Universal Login System (Admin, Owner, Normal)
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Check encrypted password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      address: user.address,
      token: generateToken(user.id)
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error during login processing." });
  }
};

// @desc    Change Password (For logged-in Normal Users & Store Owners)
// @route   PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    // Fetch fresh instance from authenticated request id
    const user = await User.findByPk(req.user.id);

    // Verify current password
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password choice is incorrect." });
    }

    // Validate new password rules
    if (!validatePasswordStructure(newPassword)) {
      return res.status(400).json({ 
        message: "New password must be 8-16 characters with at least one uppercase letter and one special character." 
      });
    }

    // Assign and save (this fires our beforeUpdate model hook to hash it automatically!)
    user.password = newPassword;
    await user.save();

    return res.status(200).json({ message: "Password updated successfully!" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, changePassword };
