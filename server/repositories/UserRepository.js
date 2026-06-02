const User = require('../Models/User');

class UserRepository{

    async createUser(userData) {
            const user = new User(userData);
            return await user.save();
    }

    async getAll(filter = {}) {
      return await User.find(filter);
  }

  async getById(id){
    return await User.findById(id)
  }

  async getUserByEmail(email) {
      return await User.findOne({ email: email });
  }

  async delete(id){
    await User.findByIdAndDelete(id)
  }

  async updateUser(id, updateData) {
      return await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true } );
  }
}
module.exports = new UserRepository();