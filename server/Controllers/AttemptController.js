// src/controllers/attemptController.js
const AttemptService = require('../services/AttemptServices');

class AttemptController {

  // GET: Fetch attempt history (Enforces data scoping based on user role)
  getAttempts = async (req, res, next) => {
    try {
      // Passes the URL queries and the user's identity to the Service
      const attempts = await AttemptService.findAttempts(req.query, req.user);
      res.status(200).json({ success: true, count: attempts.length, data: attempts });
    } catch (error) {
      next(error);
    }
  };

  // GET: Fetch a specific attempt by ID (for a detailed score summary page)
  getAttemptById = async (req, res, next) => {
    try {
      // Note: In a fully strict system, the Service should also verify 
      // if the req.user is allowed to view THIS specific attempt ID.
      const attempt = await AttemptService.getAttemptById(req.params.id, req.user);
      res.status(200).json({ success: true, data: attempt });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AttemptController();