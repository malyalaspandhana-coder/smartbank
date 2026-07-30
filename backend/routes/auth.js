// // routes/auth.js — FIXED
// const express  = require('express');
// const jwt      = require('jsonwebtoken');
// const bcrypt = require("bcryptjs");
// const { body, validationResult } = require('express-validator');
// const { protect } = require('../middleware/auth');
// const router   = express.Router();
// const Otp = require("../models/Otp");
// const { sendOTP } = require("../services/emailService");
// // FIX: require models lazily inside handlers to avoid circular dep
// // routes/auth.js -> middleware/auth.js -> models/User.js (circular = User = {})
// function getUser()     { return require('../models/User');     }
// function getAuditLog() { return require('../models/AuditLog'); }

// // const genToken = id =>
// //   jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '24h' });
// const genToken = (id, role) =>
// jwt.sign(
// { id, role },
// process.env.JWT_SECRET,
// { expiresIn: process.env.JWT_EXPIRE || '24h' }
// );

// const audit = (userId, action, result, details, req) => {
//   const AuditLog = getAuditLog();
//   return AuditLog.create({
//     userId, action, result, details,
//     ipAddress: req.clientIP || req.headers['x-forwarded-for'] || req.socket?.remoteAddress,
//     userAgent: req.headers['user-agent'],
//     severity: result === 'failure' ? 'warn' : 'info',
//   }).catch(() => {});
// };

// // ── POST /api/auth/register ───────────────────────────────────────────────────
// router.post('/register', [
//   body('firstName').trim().notEmpty().withMessage('First name is required'),
//   body('lastName').optional().trim(),
//   body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
//   body('password')
//     .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
//     .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
//     .withMessage('Password needs uppercase, lowercase and number'),
// ], async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty())
//     return res.status(400).json({ success: false, message: errors.array()[0].msg });

//   try {
//     const User = getUser();
//    const {
//   firstName,
//   lastName,
//   email,
//   phone,
//   password,
//   accountType
// } = req.body;
//     const existing = await User.findOne({ email });
//     if (existing)
//       return res.status(409).json({ success: false, message: 'Email already registered. Please login.' });


//     // Generate OTP
// const otp = Math.floor(
//     100000 + Math.random() * 900000
// ).toString();

// // Remove previous register OTP
// await Otp.deleteMany({
//     email,
//     purpose: "register"
// });

// // Save OTP
// await Otp.create({
//     email,
//     otp,
//     purpose: "register",
//     verified: false,
//     expiresAt: new Date(Date.now() + 5 * 60 * 1000),

//     registrationData: {
//         firstName,
//         lastName,
//         phone,
//         password,
//         accountType
//     }
// });

// // Send OTP
// await sendOTP(email, otp);

// // Store registration data temporarily
// // (We'll improve this in the next step)

// res.status(200).json({
//     success: true,
//     message: "OTP sent successfully."
// });
//   } catch (err) {
//     console.error('Register error:', err);
//     res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
//   }
// });

// // ── POST /api/auth/login ──────────────────────────────────────────────────────
// router.post('/login', [
//   body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
//   body('password').notEmpty().withMessage('Password required'),
// ], async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty())
//     return res.status(400).json({ success: false, message: errors.array()[0].msg });

//   try {
//     const User = getUser();
//     const { email, password, loginType } = req.body;
//     const user = await User.findOne({ email }).select('+password');
// //     
//     if (!user)
//       return res.status(401).json({ success: false, message: 'Invalid email or password.' });

//     if (user.isLocked) {
//       const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
//       return res.status(423).json({
//         success: false,
//         message: `Account locked. Try again in ${mins} minute(s).`,
//       });
//     }

//     const match = await user.comparePassword(password);
//     if (!match) {
//       await user.incLoginAttempts();
//       await audit(user._id, 'LOGIN', 'failure', { email, reason: 'wrong_password' }, req);
//       const left = Math.max(0, 5 - (user.loginAttempts + 1));
//       return res.status(401).json({
//         success: false,
//         message: `Invalid email or password.${left > 0 ? ` ${left} attempt(s) remaining.` : ' Account will be locked.'}`,
//       });
//     }

//     if (!user.isActive)
//       return res.status(403).json({ success: false, message: 'Account deactivated. Contact support.' });

//     if (loginType === "admin" && user.role !== "admin") {
//     return res.status(403).json({
//         success: false,
//         message: "Only administrators can log in here."
//     });
// }

// if (loginType === "user" && user.role !== "user") {
//     return res.status(403).json({
//         success: false,
//         message: "Administrators must use the Admin Login page."
//     });
// }

//     // const token = genToken(user._id);
//    // Generate 6-digit OTP
// const otp = Math.floor(100000 + Math.random() * 900000).toString();

// // Remove any previous login OTP
// await Otp.deleteMany({
//     email,
//     purpose: "login"
// });

// // Save new OTP
// await Otp.create({
//     email,
//     otp,
//     purpose: "login",
//     verified: false,
//     expiresAt: new Date(Date.now() + 5 * 60 * 1000)
// });

// // Send email
// await sendOTP(email, otp);

// res.json({
//     success: true,
//     message: "OTP sent successfully. Please verify to complete login."
// });
//   } catch (err) {
//     console.error('Login error:', err);
//     res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
//   }
// });
// router.post( "/login/verify",
//   [
//     body("email")
//       .isEmail()
//       .normalizeEmail(),

//     body("otp")
//       .isLength({ min: 6, max: 6 })
//       .withMessage("OTP must be 6 digits")
//   ],

//   async (req, res) => {
//     const errors = validationResult(req);

// if (!errors.isEmpty()) {
//     return res.status(400).json({
//         success: false,
//         message: errors.array()[0].msg
//     });
// }
//     try {
//         const User = getUser();

//         const { email, otp, loginType } = req.body;

//         const record = await Otp.findOne({
//     email,
//     otp,
//     purpose: "login",
//     verified: false
// });

//        const latestOtp = await Otp.findOne({
//     email,
//     purpose: "login"
// });

// if (!record) {

//     if (latestOtp) {

//         latestOtp.attempts += 1;

//         if (latestOtp.attempts >= 5) {

//             await latestOtp.deleteOne();

//             return res.status(400).json({
//                 success: false,
//                 message: "Too many invalid OTP attempts. Please login again."
//             });

//         }

//         await latestOtp.save();
//     }

//     const user = await User.findOne({ email });

//     if (user) {
//         await audit(
//             user._id,
//             "LOGIN",
//             "failure",
//             {
//                 email,
//                 reason: "invalid_otp"
//             },
//             req
//         );
//     }

//     return res.status(400).json({
//         success: false,
//         message: "Invalid OTP"
//     });

// }

//         if (record.expiresAt < new Date()) {

//     await record.deleteOne();

//     return res.status(400).json({
//         success:false,
//         message:"OTP expired"
//     });

// }
//         record.verified = true;
//         record.attempts = 0;
// await record.save();

//         const user = await User.findOne({ email });
//         if (!user) {
//     return res.status(404).json({
//         success:false,
//         message:"User not found"
//     });
// }
// if (loginType === "admin" && user.role !== "admin") {
//     return res.status(403).json({
//         success: false,
//         message: "Only administrators can log in here."
//     });
// }

// if (loginType === "user" && user.role !== "user") {
//     return res.status(403).json({
//         success: false,
//         message: "Administrators must use the Admin Login page."
//     });
// }

//         await user.updateOne({
//     loginAttempts: 0,
//     $unset: { lockUntil: 1 },
//     lastLogin: new Date(),
//     lastLoginIP: req.clientIP || ""
// });

//         const token = genToken(user._id, user.role);

//         await audit(user._id, "LOGIN", "success", { email }, req);

//         await Otp.deleteOne({
//     _id: record._id
// });

//         res.json({
//             success: true,
//             message: "Login successful",
//             token,
//             user: {
//                 id: user._id,
//                 role: user.role,
//                 firstName: user.firstName,
//                 lastName: user.lastName,
//                 email: user.email,
//                 phone: user.phone,
//                 accountNumber: user.accountNumber,
//                 accountType: user.accountType,
//                 savingsBalance: user.savingsBalance,
//                 currentBalance: user.currentBalance,
//                 totalBalance: user.totalBalance,
//                 rewardPoints: user.rewardPoints,
//                 tier: user.tier
//             }
//         });

//     } catch (err) {
//         console.error(err);

//         res.status(500).json({
//             success: false,
//             message: "Login verification failed"
//         });
//     }
// });
// router.post("/register/verify", [

//     body("email")
//         .isEmail()
//         .normalizeEmail(),

//     body("otp")
//         .isLength({ min: 6, max: 6 })
//         .withMessage("OTP must be 6 digits")

// ], async (req, res) => {

//     const errors = validationResult(req);

//     if (!errors.isEmpty()) {
//         return res.status(400).json({
//             success: false,
//             message: errors.array()[0].msg
//         });
//     }

//     try {

//         const User = getUser();

//         const { email, otp } = req.body;

//         const record = await Otp.findOne({
//             email,
//             otp,
//             purpose: "register",
//             verified: false
//         });

//         if (!record) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid OTP"
//             });
//         }

//         if (record.expiresAt < new Date()) {

//             await record.deleteOne();

//             return res.status(400).json({
//                 success: false,
//                 message: "OTP expired"
//             });

//         }

//         const existing = await User.findOne({ email });

//         if (existing) {

//             await record.deleteOne();

//             return res.status(409).json({
//                 success: false,
//                 message: "Email already registered."
//             });

//         }

//         const data = record.registrationData;

//         const user = await User.create({

//             firstName: data.firstName,
//             lastName: data.lastName || "",
//             email,
//             phone: data.phone || "",
//             password: data.password,
//             accountType: data.accountType || "savings",
//             isVerified: true

//         });

//         await audit(
//             user._id,
//             "REGISTER",
//             "success",
//             { email },
//             req
//         );

//         await record.deleteOne();

//         res.status(201).json({
//             success: true,
//             message: "Account created successfully."
//         });

//     } catch (err) {

//         console.error(err);

//         res.status(500).json({
//             success: false,
//             message: "Registration verification failed."
//         });

//     }

// });
// // ===============================
// // FORGOT PASSWORD - SEND OTP
// // ===============================
// router.post("/forgot-password", async (req, res) => {
//     try {

//         const User = getUser();
//         const { email } = req.body;

//         if (!email) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Email is required."
//             });
//         }

//         const user = await User.findOne({ email });

//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found."
//             });
//         }

//         // Delete previous OTP
//         await Otp.deleteMany({
//             email,
//             purpose: "forgot-password"
//         });

//         const otp = Math.floor(
//             100000 + Math.random() * 900000
//         ).toString();

//         await Otp.create({
//             email,
//             otp,
//             purpose: "forgot-password",
//             verified: false,
//             expiresAt: new Date(Date.now() + 10 * 60 * 1000)
//         });

//         await sendOTP(
//             email,
//             otp,
//             "SmartBank Password Reset OTP"
//         );

//         res.json({
//             success: true,
//             message: "OTP sent successfully."
//         });

//     } catch (err) {

//         res.status(500).json({
//             success: false,
//             message: err.message
//         });

//     }
// });
// // ===============================
// // VERIFY FORGOT PASSWORD OTP
// // ===============================
// router.post("/forgot-password/verify", async (req, res) => {

//     try {

//         const { email, otp } = req.body;

//         const otpDoc = await Otp.findOne({
//             email,
//             otp,
//             purpose: "forgot-password"
//         });

//         if (!otpDoc) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid OTP."
//             });
//         }

//         if (otpDoc.expiresAt < new Date()) {

//             await otpDoc.deleteOne();

//             return res.status(400).json({
//                 success: false,
//                 message: "OTP expired."
//             });
//         }

//         otpDoc.verified = true;

//         await otpDoc.save();

//         res.json({
//             success: true,
//             message: "OTP verified."
//         });

//     } catch (err) {

//         res.status(500).json({
//             success: false,
//             message: err.message
//         });

//     }

// });
// // ===============================
// // RESET PASSWORD
// // ===============================
// router.put("/reset-password", async (req, res) => {

//     try {

//         const User = getUser();
//         const { email, password } = req.body;

//         const otpDoc = await Otp.findOne({
//             email,
//             purpose: "forgot-password",
//             verified: true
//         });

//         if (!otpDoc) {

//             return res.status(400).json({
//                 success: false,
//                 message: "OTP verification required."
//             });

//         }

//         const user = await User.findOne({ email });

//         if (!user) {

//             return res.status(404).json({
//                 success: false,
//                 message: "User not found."
//             });

//         }

//         user.password = await bcrypt.hash(password, 12);

//         user.passwordChangedAt = new Date();

//         await user.save();

//         await otpDoc.deleteOne();

//         res.json({
//             success: true,
//             message: "Password updated successfully."
//         });

//     } catch (err) {

//         res.status(500).json({
//             success: false,
//             message: err.message
//         });

//     }

// });

// // ── POST /api/auth/logout ─────────────────────────────────────────────────────
// router.post('/logout', protect, async (req, res) => {
//   await audit(req.user._id, 'LOGOUT', 'success', {}, req);
//   res.json({ success: true, message: 'Logged out successfully.' });
// });

// // ── GET /api/auth/me ──────────────────────────────────────────────────────────
// router.get('/me', protect, async (req, res) => {
//   const User = getUser();
//   const user = await User.findById(req.user._id).select('-password');
//   res.json({ success: true, user });
// });

// // ── PUT /api/auth/change-password ─────────────────────────────────────────────
// router.put('/change-password', protect, [
//   body('currentPassword').notEmpty().withMessage('Current password required'),
//   body('newPassword')
//     .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
//     .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
//     .withMessage('Password needs uppercase, lowercase and number'),
// ], async (req, res) => {
//   const errors = validationResult(req);
//   if (!errors.isEmpty())
//     return res.status(400).json({ success: false, message: errors.array()[0].msg });

//   try {
//     const User = getUser();
//     const user  = await User.findById(req.user._id).select('+password');
//     const match = await user.comparePassword(req.body.currentPassword);
//     if (!match)
//       return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

//     user.password = req.body.newPassword;
//     await user.save();
//     await audit(req.user._id, 'PASSWORD_CHANGE', 'success', {}, req);
//     res.json({ success: true, message: 'Password changed successfully.' });
//   } catch (err) {
//     console.error('Change password error:', err);
//     res.status(500).json({ success: false, message: 'Password change failed.' });
//   }
// });

// module.exports = router;
// routes/auth.js — FIXED
const express  = require('express');
const jwt      = require('jsonwebtoken');
const bcrypt = require("bcryptjs");
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const router   = express.Router();
const Otp = require("../models/Otp");
const { sendOTP } = require("../services/emailService");
// FIX: require models lazily inside handlers to avoid circular dep
// routes/auth.js -> middleware/auth.js -> models/User.js (circular = User = {})
function getUser()     { return require('../models/User');     }
function getAuditLog() { return require('../models/AuditLog'); }

// const genToken = id =>
//   jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '24h' });
const genToken = (id, role) =>
jwt.sign(
{ id, role },
process.env.JWT_SECRET,
{ expiresIn: process.env.JWT_EXPIRE || '24h' }
);

const audit = (userId, action, result, details, req) => {
  const AuditLog = getAuditLog();
  return AuditLog.create({
    userId, action, result, details,
    ipAddress: req.clientIP || req.headers['x-forwarded-for'] || req.socket?.remoteAddress,
    userAgent: req.headers['user-agent'],
    severity: result === 'failure' ? 'warn' : 'info',
  }).catch(() => {});
};

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').optional().trim(),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password needs uppercase, lowercase and number'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, message: errors.array()[0].msg });

  try {
    const User = getUser();
   const {
  firstName,
  lastName,
  email,
  phone,
  password,
  accountType
} = req.body;
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ success: false, message: 'Email already registered. Please login.' });


    // Generate OTP
const otp = Math.floor(
    100000 + Math.random() * 900000
).toString();

// Remove previous register OTP
await Otp.deleteMany({
    email,
    purpose: "register"
});

// Save OTP
await Otp.create({
    email,
    otp,
    purpose: "register",
    verified: false,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),

    registrationData: {
        firstName,
        lastName,
        phone,
        password,
        accountType
    }
});

// Send OTP
await sendOTP(email, otp);

// Store registration data temporarily
// (We'll improve this in the next step)

res.status(200).json({
    success: true,
    message: "OTP sent successfully."
});
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, message: errors.array()[0].msg });

  try {
    const User = getUser();
    const { email, password, loginType } = req.body;
    const user = await User.findOne({ email }).select('+password');
//     
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    if (user.isLocked) {
      const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Account locked. Try again in ${mins} minute(s).`,
      });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      await user.incLoginAttempts();
      await audit(user._id, 'LOGIN', 'failure', { email, reason: 'wrong_password' }, req);
      const left = Math.max(0, 5 - (user.loginAttempts + 1));
      return res.status(401).json({
        success: false,
        message: `Invalid email or password.${left > 0 ? ` ${left} attempt(s) remaining.` : ' Account will be locked.'}`,
      });
    }

    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Account deactivated. Contact support.' });

    if (loginType === "admin" && user.role !== "admin") {
    return res.status(403).json({
        success: false,
        message: "Only administrators can log in here."
    });
}

if (loginType === "user" && user.role !== "user") {
    return res.status(403).json({
        success: false,
        message: "Administrators must use the Admin Login page."
    });
}

    // const token = genToken(user._id);
   // Generate 6-digit OTP
const otp = Math.floor(100000 + Math.random() * 900000).toString();

// Remove any previous login OTP
await Otp.deleteMany({
    email,
    purpose: "login"
});

// Save new OTP
await Otp.create({
    email,
    otp,
    purpose: "login",
    verified: false,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000)
});

// Send email
await sendOTP(email, otp);

res.json({
    success: true,
    message: "OTP sent successfully. Please verify to complete login."
});
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
});
router.post( "/login/verify",
  [
    body("email")
      .isEmail()
      .normalizeEmail(),

    body("otp")
      .isLength({ min: 6, max: 6 })
      .withMessage("OTP must be 6 digits")
  ],

  async (req, res) => {
    const errors = validationResult(req);

if (!errors.isEmpty()) {
    return res.status(400).json({
        success: false,
        message: errors.array()[0].msg
    });
}
    try {
        const User = getUser();

        const { email, otp, loginType } = req.body;

        const record = await Otp.findOne({
    email,
    otp,
    purpose: "login",
    verified: false
});

       const latestOtp = await Otp.findOne({
    email,
    purpose: "login"
});

if (!record) {

    if (latestOtp) {

        latestOtp.attempts += 1;

        if (latestOtp.attempts >= 5) {

            await latestOtp.deleteOne();

            return res.status(400).json({
                success: false,
                message: "Too many invalid OTP attempts. Please login again."
            });

        }

        await latestOtp.save();
    }

    const user = await User.findOne({ email });

    if (user) {
        await audit(
            user._id,
            "LOGIN",
            "failure",
            {
                email,
                reason: "invalid_otp"
            },
            req
        );
    }

    return res.status(400).json({
        success: false,
        message: "Invalid OTP"
    });

}

        if (record.expiresAt < new Date()) {

    await record.deleteOne();

    return res.status(400).json({
        success:false,
        message:"OTP expired"
    });

}
        record.verified = true;
        record.attempts = 0;
await record.save();

        const user = await User.findOne({ email });
        if (!user) {
    return res.status(404).json({
        success:false,
        message:"User not found"
    });
}
if (loginType === "admin" && user.role !== "admin") {
    return res.status(403).json({
        success: false,
        message: "Only administrators can log in here."
    });
}

if (loginType === "user" && user.role !== "user") {
    return res.status(403).json({
        success: false,
        message: "Administrators must use the Admin Login page."
    });
}

        await user.updateOne({
    $set: {
        loginAttempts: 0,
        lastLogin: new Date(),
        lastLoginIP: req.clientIP || ""
    },
    $unset: { lockUntil: 1 }
});

        const token = genToken(user._id, user.role);

        await audit(user._id, "LOGIN", "success", { email }, req);

        await Otp.deleteOne({
    _id: record._id
});

        res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                accountNumber: user.accountNumber,
                accountType: user.accountType,
                savingsBalance: user.savingsBalance,
                currentBalance: user.currentBalance,
                totalBalance: user.totalBalance,
                rewardPoints: user.rewardPoints,
                tier: user.tier
            }
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Login verification failed"
        });
    }
});
router.post("/register/verify", [

    body("email")
        .isEmail()
        .normalizeEmail(),

    body("otp")
        .isLength({ min: 6, max: 6 })
        .withMessage("OTP must be 6 digits")

], async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg
        });
    }

    try {

        const User = getUser();

        const { email, otp } = req.body;

        const record = await Otp.findOne({
            email,
            otp,
            purpose: "register",
            verified: false
        });

        if (!record) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        if (record.expiresAt < new Date()) {

            await record.deleteOne();

            return res.status(400).json({
                success: false,
                message: "OTP expired"
            });

        }

        const existing = await User.findOne({ email });

        if (existing) {

            await record.deleteOne();

            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });

        }

        const data = record.registrationData;

        const user = await User.create({

            firstName: data.firstName,
            lastName: data.lastName || "",
            email,
            phone: data.phone || "",
            password: data.password,
            accountType: data.accountType || "savings",
            isVerified: true

        });

        await audit(
            user._id,
            "REGISTER",
            "success",
            { email },
            req
        );

        await record.deleteOne();

        res.status(201).json({
            success: true,
            message: "Account created successfully."
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Registration verification failed."
        });

    }

});
// ===============================
// FORGOT PASSWORD - SEND OTP
// ===============================
router.post("/forgot-password", async (req, res) => {
    try {

        const User = getUser();
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Delete previous OTP
        await Otp.deleteMany({
            email,
            purpose: "forgot-password"
        });

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        await Otp.create({
            email,
            otp,
            purpose: "forgot-password",
            verified: false,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        });

        await sendOTP(
            email,
            otp,
            "SmartBank Password Reset OTP"
        );

        res.json({
            success: true,
            message: "OTP sent successfully."
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
});
// ===============================
// VERIFY FORGOT PASSWORD OTP
// ===============================
router.post("/forgot-password/verify", async (req, res) => {

    try {

        const { email, otp } = req.body;

        const otpDoc = await Otp.findOne({
            email,
            otp,
            purpose: "forgot-password"
        });

        if (!otpDoc) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP."
            });
        }

        if (otpDoc.expiresAt < new Date()) {

            await otpDoc.deleteOne();

            return res.status(400).json({
                success: false,
                message: "OTP expired."
            });
        }

        otpDoc.verified = true;

        await otpDoc.save();

        res.json({
            success: true,
            message: "OTP verified."
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});
// ===============================
// RESET PASSWORD
// ===============================
router.put("/reset-password", async (req, res) => {

    try {

        const User = getUser();
        const { email, password } = req.body;

        const otpDoc = await Otp.findOne({
            email,
            purpose: "forgot-password",
            verified: true
        });

        if (!otpDoc) {

            return res.status(400).json({
                success: false,
                message: "OTP verification required."
            });

        }

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found."
            });

        }

        user.password = await bcrypt.hash(password, 12);

        user.passwordChangedAt = new Date();

        await user.save();

        await otpDoc.deleteOne();

        res.json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
router.post('/logout', protect, async (req, res) => {
  await audit(req.user._id, 'LOGOUT', 'success', {}, req);
  res.json({ success: true, message: 'Logged out successfully.' });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  const User = getUser();
  const user = await User.findById(req.user._id).select('-password');
  res.json({ success: true, user });
});

// ── PUT /api/auth/change-password ─────────────────────────────────────────────
router.put('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password needs uppercase, lowercase and number'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, message: errors.array()[0].msg });

  try {
    const User = getUser();
    const user  = await User.findById(req.user._id).select('+password');
    const match = await user.comparePassword(req.body.currentPassword);
    if (!match)
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

    user.password = req.body.newPassword;
    await user.save();
    await audit(req.user._id, 'PASSWORD_CHANGE', 'success', {}, req);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Password change failed.' });
  }
});

module.exports = router;