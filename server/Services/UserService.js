const UserRepository = require('../repositories/UserRepository');
const bcrypt = require('bcrypt'); 
const jwt = require('jsonwebtoken');

class UserService {
  
  async createUser(userData) {
    const existingUser = await UserRepository.getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('משתמש עם אימייל זה כבר קיים במערכת'); 
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
    
    const userToSave = { ...userData, password: hashedPassword ,role: 'user'};
    return await UserRepository.createUser(userToSave);
  }

  // 2. Get All Users - Checked in the Router (Manager only), but safe here
  async getAllUsers(queryParams = {}) {
    const filters = {};

    if (queryParams.name) {
      filters.name = { $regex: queryParams.name, $options: 'i' };
    }
    if (queryParams.isPremium !== undefined) {
      filters.isPremium = queryParams.isPremium === 'true';
    }

    return await UserRepository.getAll(filters);
  }

  async getUserById(id, requestingUser) {
    if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
      throw new Error('אין לך הרשאה לצפות בפרטים של משתמש אחר'); // Translates to 403 Forbidden
    }

    const user = await UserRepository.getById(id);
    if (!user) {
      throw new Error('המשתמש המבוקש לא נמצא'); 
    }
    return user;
  }

  async updateUser(id, updateData, requestingUser) {
    // SECURITY CHECK: Are you a manager, or are you updating your own profile?
    console.log(requestingUser.id +",  "+ id);
    
    if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
      throw new Error('אין לך הרשאה לעדכן פרטים של משתמש אחר');
    }

    const existingUser = await UserRepository.getById(id);
    if (!existingUser) {
      throw new Error('המשתמש שברצונך לעדכן לא נמצא במערכת');
    }

    if (updateData.email && updateData.email !== existingUser.email) {
      const emailTaken = await UserRepository.getUserByEmail(updateData.email);
      if (emailTaken) {
        throw new Error('כתובת האימייל החדשה כבר בשימוש על ידי משתמש אחר');
      }
    }

    if (updateData.password) {
      const saltRounds = 10;
      updateData.password = await bcrypt.hash(updateData.password, saltRounds);
    }

    if(requestingUser.role !== 'admin'){
        if(updateData.role)
            updateData.role = 'user'
    }

    return await UserRepository.updateUser(id, updateData);
  }

  async becomePremiom(creditData , requestingUser){
    
    
    const user = await UserRepository.getById(requestingUser.id);
    if(!user)
        throw new Error('no user found')
    //fake payment

      const token = jwt.sign(
      { id: user._id, role: 'premium' }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' } 
    );
    const updateU = await UserRepository.updateUser(requestingUser.id , {...requestingUser , role : 'premium'}) 
    return {updateU , token};

  }

  // 5. Delete User (Protected)
  async deleteUser(id, requestingUser) {
    // SECURITY CHECK: Are you a manager, or are you deleting your own profile?
    if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
       throw new Error('אין לך הרשאה למחוק משתמש אחר');
    }

    const user = await UserRepository.getById(id);
    if (!user) {
      throw new Error('המשתמש שברצונך למחוק לא קיים במערכת');
    }

    return await UserRepository.delete(id);
  }

  // 6. Login
  async login(email, password) {
    const user = await UserRepository.getUserByEmail(email);    
    if (!user) throw new Error('no user found check email or password'); 
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
       throw new Error('no user found check email or password'); 
    }
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' } 
    );
    return { user, token };
  }
}
module.exports = new UserService();