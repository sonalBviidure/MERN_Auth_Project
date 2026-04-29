const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// SIGN UP
router.post("/signup", async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password)
    return res.json({ msg: "All fields required" });

  const exist = await User.findOne({ email });
  if (exist) return res.json({ msg: "Email already exists" });

  const hashed = await bcrypt.hash(password, 10);

  const user = new User({ firstName, lastName, email, password: hashed });
  await user.save();

  res.json({ msg: "User Registered Successfully" });
});

// SIGN IN
router.post("/signin", async (req, res) =>  {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.json({ msg: "Invalid Email" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.json({ msg: "Invalid Password" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

 res.json({
  msg: "Login Successful",
  token,
  user: {
    firstName: user.firstName,
    email: user.email
  }
});
});

module.exports = router;