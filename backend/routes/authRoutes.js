const express = require('express');
 const router = express.Router();
 const verifyToken = require('../middleware/verifyToken');
 const { register, login } = require('../controllers/authController');
 const { me } = require('../controllers/authController');

 router.post('/register', register);
 router.post('/login', login);
 router.get('/me', verifyToken, me);

 module.exports = router;