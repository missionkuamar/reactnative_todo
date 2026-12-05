const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT
const generateToken = (id) => {
  console.log('🔑 Generating JWT for User ID:', id);
  if (!process.env.JWT_SECRET) {
    console.error('🚨 CRITICAL ERROR: JWT_SECRET .env file mein missing hai!');
    debugger;
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  console.log('\n--- 📥 POST /api/auth/register Hit ---');
  console.log('📦 Request Body:', {
    name: req.body?.name,
    email: req.body?.email,
    password: req.body?.password ? '***PROVIDED***' : 'MISSING',
  });

  debugger; // Breakpoint: Request inspect karne ke liye

  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.warn('⚠️ Register Validation Failed: Missing fields');
      return res
        .status(400)
        .json({ success: false, message: 'Please provide all fields' });
    }

    const userExists = await User.findOne({ email });
    console.log('🔍 User Exists Check:', userExists ? `Found (${userExists._id})` : 'Not Found');

    if (userExists) {
      console.warn('⚠️ Register Blocked: User already exists ->', email);
      return res
        .status(400)
        .json({ success: false, message: 'User already exists' });
    }

    console.log('💾 Creating new user in DB...');
    const user = await User.create({ name, email, password });
    console.log('✅ User Created Successfully:', user._id);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (error) {
    console.error('🔥 Error in registerUser:', error.message);
    console.error(error.stack);
    debugger; // Breakpoint: Server/DB error inspect karne ke liye
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  console.log('\n--- 📥 POST /api/auth/login Hit ---');
  console.log('📦 Request Body:', {
    email: req.body?.email,
    password: req.body?.password ? '***PROVIDED***' : 'MISSING',
  });

  debugger; // Breakpoint: Login request inspect karne ke liye

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.warn('⚠️ Login Validation Failed: Email ya password missing hai');
      return res
        .status(400)
        .json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    console.log('🔍 DB User Lookup:', user ? `User found (${user._id})` : 'No user found with this email');

    if (user) {
      const isMatch = await user.matchPassword(password);
      console.log('🔐 Password Match Result:', isMatch);

      if (isMatch) {
        const token = generateToken(user._id);
        console.log('✅ Login Successful for:', email);

        return res.json({
          success: true,
          _id: user._id,
          name: user.name,
          email: user.email,
          token,
        });
      }
    }

    console.warn('❌ Login Failed (401): Invalid email or password for ->', email);
    return res
      .status(401)
      .json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    console.error('🔥 Error in loginUser:', error.message);
    console.error(error.stack);
    debugger; // Breakpoint: Login server error inspect karne ke liye
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  console.log('\n--- 📥 GET /api/auth/me Hit ---');
  console.log('👤 Authenticated req.user:', req.user);

  if (!req.user) {
    console.error('🚨 Error in getMe: req.user undefined hai (Auth middleware check karein)');
    debugger;
  }

  res.json({
    success: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};

module.exports = { registerUser, loginUser, getMe };