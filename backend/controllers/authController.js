const { User } = require('../models');
const jwt = require('jsonwebtoken');

// Helper component to sign secure session tokens
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// Structural password verification matrix matching prompt guidelines
const validatePasswordStructure = (password) => {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 16) return false;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasUpperCase && hasSpecialChar;
};

// @desc    Register a Normal Account user profile
// @route   POST /api/auth/signup
const registerUser = async (req, res) => {
  try {
    const { name, address, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    // 1. Explicit structural validation rule verification
    if (!validatePasswordStructure(password)) {
      return res.status(400).json({ 
        message: "Password must be 8-16 characters, including at least one uppercase letter and one special character." 
      });
    }

    // 2. Intercept registration attempts for existing entities
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: "This email address is already registered." });
    }

    // 3. Create entry row mapping (Role forces strictly to 'Normal' for general signups)
    const user = await User.create({
      name: name?.trim(),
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

// @desc    Universal Account Entry Authorization
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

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

// @desc    Modify Active Session Access Credentials
// @route   PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required.' });
    }
    
    const user = await User.findByPk(req.user.id);

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password choice is incorrect." });
    }

    if (!validatePasswordStructure(newPassword)) {
      return res.status(400).json({ 
        message: "New password must be 8-16 characters with at least one uppercase letter and one special character." 
      });
    }

    user.password = newPassword;
    await user.save(); // Model hooks hash the new string automatically here

    return res.status(200).json({ message: "Password updated successfully!" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, changePassword };
