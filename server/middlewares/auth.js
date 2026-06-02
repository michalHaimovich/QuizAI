const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded; 
    
    next(); 
  } catch (error) {
    res.status(401).json({ error: 'נא להתחבר למערכת.' });
  }
};


const requireManager = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'פעולה זו מורשית למנהלים בלבד.' });
  }
  next();
};

module.exports = { requireAuth, requireManager };