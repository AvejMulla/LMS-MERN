const express = require("express");
const {
  getCourseLectures,
  createLecture,
  updateLecture,
  deleteLecture,
} = require("../controllers/lectureController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/course/:courseId", protect, getCourseLectures);
router.post("/course/:courseId", protect, authorize("admin", "instructor"), createLecture);
router.put("/:id", protect, authorize("admin", "instructor"), updateLecture);
router.delete("/:id", protect, authorize("admin", "instructor"), deleteLecture);

module.exports = router;
