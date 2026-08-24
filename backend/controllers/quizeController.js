const Quiz = require("../models/Quiz");
const Course = require("../models/Course");

const getCourseQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId }).populate("createdBy", "name email");
    return res.status(200).json(quizzes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createQuiz = async (req, res) => {
  try {
    const { title, questions } = req.body;
    const { courseId } = req.params;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "Quiz title and questions are required" });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to create quizzes for this course" });
    }

    const quiz = await Quiz.create({
      course: courseId,
      title,
      questions,
      createdBy: req.user.id,
    });

    return res.status(201).json({ message: "Quiz created successfully", quiz });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: "Answers are required" });
    }

    let score = 0;

    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        score += 1;
      }
    });

    return res.status(200).json({
      message: "Quiz submitted successfully",
      score,
      totalQuestions: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCourseQuizzes,
  createQuiz,
  submitQuiz,
};
