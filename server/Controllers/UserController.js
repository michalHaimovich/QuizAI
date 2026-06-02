// src/controllers/userController.js
const { success } = require('zod');
const { validate } = require('../Models/User');
const UserService = require('../Services/UserService');
const { registerUserSchema, loginUserSchema, updateUserSchema, becomePremiumSchema } = require('../validators/userValidator');

class UserController {

  // POST: Register a new user
  register = async (req, res, next) => {
    try {
      const validData = registerUserSchema.parse(req.body);
      const newUser = await UserService.createUser(validData);
      
      // We purposefully do not return the password hash
      res.status(201).json({ 
        success: true, 
        data: { _id: newUser._id, name: newUser.name, email: newUser.email }
      });
    } catch (error) {
      next(error); // Passes Zod or Service errors to the Global Error Handler
    }
  };

  // POST: Login and get a token
  login = async (req, res, next) => {
    try {
      const validData = loginUserSchema.parse(req.body);
      const { user, token } = await UserService.login(validData.email, validData.password);
      
      res.status(200).json({ 
        success: true, 
        token, 
        user: { _id: user._id, name: user.name, role: user.role } 
      });
    } catch (error) {
      next(error);
    }
  };

  // GET: Get all users (Supports filters like ?isPremium=true)
  getAllUsers = async (req, res, next) => {
    try {
      const users = await UserService.getAllUsers(req.query);
      res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
      next(error);
    }
  };

  // GET: Get a single user by ID
  getUserById = async (req, res, next) => {
    try {
      const user = await UserService.getUserById(req.params.id , req.user );
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  // PUT: Update user profile
  updateUser = async (req, res, next) => {
    try {
      const validData = updateUserSchema.parse(req.body);
      
      console.log("user: "+req.user);
      const updatedUser = await UserService.updateUser(req.user.id, validData , req.user);

      
      
      
      res.status(200).json({ 
        success: true, 
        data: { _id: updatedUser._id, name: updatedUser.name, email: updatedUser.email } 
      });
    } catch (error) {
      next(error);
    }
  };

  becomePremiom = async (req, res, next) => {
    try {
      const validCredit = becomePremiumSchema.parse(req.body);
      
      // הסרביס משדרג את המשתמש במסד הנתונים
      const {updateU , token} = await UserService.becomePremiom(validCredit, req.user);
      
      // 🛠️ התיקון: אנחנו מייצרים כאן טוקן חדש שמכיל את התפקיד החדש!
      // (השתמשי בפונקציה שאיתה את מייצרת טוקנים בד"כ, למשל jwt.sign)
      
      
      // השרת שולח לפרונטאנד את המשתמש המעודכן + הטוקן החדש
      res.status(200).json({
        success: true,
        message: 'התשלום עבר בהצלחה! החשבון שודרג.',
        token: token, // הפרונטאנד פשוט ייקח את זה וידרוס את הטוקן הישן!
        data: updateU
      });
    }
    catch (error) {
      next(error);
    }
  }

  // DELETE: Delete a user
  deleteUser = async (req, res, next) => {
    try {
      await UserService.deleteUser(req.params.id , req.user);
      res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new UserController();