const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth')

const userController = require('../Controllers/userController');

router.post('/register', userController.register);

router.post('/login',userController.login);

router.get('/',auth.requireAuth,auth.requireManager, userController.getAllUsers);

router.get('/:id',auth.requireAuth, userController.getUserById);

router.put('/:id',auth.requireAuth, userController.updateUser);

router.post('/become-premium',auth.requireAuth,userController.becomePremiom);

router.delete('/:id',auth.requireAuth, userController.deleteUser);

module.exports = router;