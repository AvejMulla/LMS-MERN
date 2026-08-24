const express = require("express");
const {
  getCourseQuizzes,
  createQuiz,
  submitQuiz,
} = require("../controllers/quizeController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/course/:courseId", protect, getCourseQuizzes);
router.post("/course/:courseId", protect, authorize("admin", "instructor"), createQuiz);
router.post("/:id/submit", protect, submitQuiz);

module.exports = router;
