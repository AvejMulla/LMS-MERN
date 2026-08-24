const Lecture = require("../models/Lecture");
const Course = require("../models/Course");

const getCourseLectures = async (req, res) => {
  try {
    const lectures = await Lecture.find({ course: req.params.courseId }).sort({ createdAt: 1 });
    return res.status(200).json(lectures);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createLecture = async (req, res) => {
  try {
    const { title, content, videoUrl, duration } = req.body;
    const { courseId } = req.params;

    if (!title || !content) {
      return res.status(400).json({ message: "Lecture title and content are required" });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to add lectures to this course" });
    }

    const lecture = await Lecture.create({
      course: courseId,
      title,
      content,
      videoUrl: videoUrl || "",
      duration: duration || "",
    });

    return res.status(201).json({ message: "Lecture created successfully", lecture });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);

    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    const course = await Course.findById(lecture.course);

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to update this lecture" });
    }

    const updatedLecture = await Lecture.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });

    return res.status(200).json({ message: "Lecture updated successfully", lecture: updatedLecture });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteLecture = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);

    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    const course = await Course.findById(lecture.course);

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to delete this lecture" });
    }

    await Lecture.findByIdAndDelete(req.params.id);

    return res.status(200).json({ message: "Lecture deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCourseLectures,
  createLecture,
  updateLecture,
  deleteLecture,
};
