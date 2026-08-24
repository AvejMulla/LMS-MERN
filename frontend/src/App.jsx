import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('lms_token') || ''}`,
  },
});

const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) {
    resolve(true);
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const stats = [
  { label: 'Active Students', value: '12.4K' },
  { label: 'Courses', value: '180+' },
  { label: 'Instructor Rating', value: '4.9/5' },
];

const features = [
  { icon: '✓', title: 'Learning Dashboard', text: 'Track student enrollments, progress, and performance in real time.' },
  { icon: '▣', title: 'Assignments & Quizzes', text: 'Create, grade, and evaluate learning activities from a single place.' },
  { icon: '◈', title: 'Course Libraries', text: 'Organize materials, lectures, and notes for structured learning journeys.' },
  { icon: '★', title: 'Role-Based Access', text: 'Secure login flows for students, instructors, and administrators.' },
];

const courses = [
  { name: 'Full Stack Web Development', category: 'Development', duration: '8 weeks', price: '$49' },
  { name: 'UI/UX Design Masterclass', category: 'Design', duration: '6 weeks', price: '$39' },
  { name: 'Data Analytics Fundamentals', category: 'Analytics', duration: '7 weeks', price: '$45' },
  { name: 'Digital Marketing Growth', category: 'Marketing', duration: '5 weeks', price: '$35' },
];

function HomePage() {
  const [availableCourses, setAvailableCourses] = useState([]);
  const [courseMessage, setCourseMessage] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE}/courses`)
      .then((response) => setAvailableCourses(response.data))
      .catch(() => setCourseMessage('Courses are temporarily unavailable.'));
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <span className="brand-badge">L</span>
          <span>LMS Pro</span>
        </div>

        <nav className="site-nav">
          <a href="#features">Features</a>
          <a href="#courses">Courses</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <div className="header-actions">
          <Link to="/login" className="secondary-btn">Login</Link>
          <Link to="/register" className="primary-btn">Join Now</Link>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Modern learning platform</span>
          <h1>Build smarter learning experiences for every student.</h1>
          <p>
            Manage courses, lectures, assignments, enrollments, and quiz performance from one
            centralized platform built for digital education.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-btn">Explore Courses</Link>
            <Link to="/login" className="secondary-btn">Watch Demo</Link>
          </div>
        </div>

        <div className="hero-panel">
          <div className="panel-card">
            <div className="section-label">This week</div>
            <h3>Course completion</h3>
            <div className="progress-ring">
              <span>86%</span>
            </div>
            <ul>
              <li>12 lessons completed</li>
              <li>3 upcoming quizzes</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="course-section" id="courses">
        <div className="stats-row">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-box">
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="section-head">
          <span className="section-label">Why teams choose LMS Pro</span>
          <h2>Everything students and instructors need in one place.</h2>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <div key={feature.title} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="course-section" id="pricing">
        <div className="section-head">
          <span className="section-label">Popular courses</span>
          <h2>Explore top learning tracks.</h2>
        </div>

        <div className="course-grid">
          {(availableCourses.length ? availableCourses : courses).map((course) => (
            <article key={course._id || course.name} className="course-card">
              <div className="course-thumb">{course.category.slice(0, 2)}</div>
              <div className="course-meta">
                <span>{course.category}</span>
                <span>{course.duration}</span>
              </div>
              <h3>{course.name}</h3>
              <p>Interactive lessons, guided modules, and practical assignments to accelerate learning.</p>
              <div className="footer-row">
                <span className="price-tag">{course.price}</span>
                <Link to={course._id ? `/course/${course._id}` : '/register'} className="primary-btn">View Course</Link>
              </div>
            </article>
          ))}
        </div>
        {courseMessage && <p className="form-message">{courseMessage}</p>}
      </section>
    </div>
  );
}

function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const endpoint = isLogin ? `${API_BASE}/auth/login` : `${API_BASE}/auth/register`;
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await axios.post(endpoint, payload, {
        withCredentials: true,
      });

      const { token, user } = response.data;

      if (token) {
        localStorage.setItem('lms_token', token);
      }

      if (user) {
        localStorage.setItem('lms_user', JSON.stringify(user));
      }

      setMessage(response.data.message || 'Success');
      navigate('/dashboard', { state: { message: response.data.message } });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="section-head">
          <span className="section-label">{isLogin ? 'Welcome back' : 'Create account'}</span>
          <h2>{isLogin ? 'Login to your account' : 'Register as a learner'}</h2>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
            />
          </div>

          {!isLogin && (
            <div className="form-field">
              <label>Role</label>
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          {message && <div className="form-message">{message}</div>}

          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Register'}
            </button>
            <Link to={isLogin ? '/register' : '/login'} className="inline-link">
              {isLogin ? 'Create account' : 'Already have an account?'}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, roles }) {
  const navigate = useNavigate();
  const token = localStorage.getItem('lms_token');
  const user = JSON.parse(localStorage.getItem('lms_user') || '{}');

  useEffect(() => {
    if (!token || (roles && !roles.includes(user.role))) navigate('/login', { replace: true });
  }, [navigate, roles, token, user.role]);

  if (!token || (roles && !roles.includes(user.role))) return null;
  return children;
}

function Navigation() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('lms_user') || '{}');
  const logout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    navigate('/login');
  };

  return (
    <header className="site-header dashboard-nav">
      <Link to="/" className="brand"><span className="brand-badge">L</span><span>LMS Pro</span></Link>
      <nav className="site-nav"><Link to="/dashboard">Dashboard</Link><Link to="/#courses">Courses</Link></nav>
      <div className="header-actions"><span className="user-chip">{user.name || user.role}</span><button className="secondary-btn" type="button" onClick={logout}>Logout</button></div>
    </header>
  );
}

function CoursePage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [message, setMessage] = useState('Loading course...');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE}/courses/${courseId}`)
      .then((response) => {
        setCourse(response.data);
        setMessage('');
      })
      .catch((error) => setMessage(error.response?.data?.message || 'Unable to load course'));
  }, [courseId]);

  const handleEnroll = async () => {
    const token = localStorage.getItem('lms_token');
    if (!token) {
      navigate('/login', { state: { message: 'Please login before enrolling.' } });
      return;
    }

    setEnrolling(true);
    setMessage('Preparing secure payment...');

    try {
      const response = await axios.post(
        `${API_BASE}/payments/create-order`,
        { courseId },
        getAuthConfig(),
      );

      if (response.data.enrollment) {
        navigate('/dashboard', { state: { message: response.data.message } });
        return;
      }

      const isCheckoutReady = await loadRazorpay();
      if (!isCheckoutReady) {
        setMessage('Payment checkout could not load. Check your internet connection and try again.');
        return;
      }

      const checkout = new window.Razorpay({
        key: response.data.keyId,
        amount: response.data.order.amount,
        currency: response.data.order.currency,
        name: 'LMS Pro',
        description: response.data.course.name,
        order_id: response.data.order.id,
        handler: async (paymentResponse) => {
          try {
            const verification = await axios.post(
              `${API_BASE}/payments/verify`,
              { ...paymentResponse, courseId },
              getAuthConfig(),
            );
            navigate('/dashboard', { state: { message: verification.data.message } });
          } catch (error) {
            setMessage(error.response?.data?.message || 'Payment verification failed');
          } finally {
            setEnrolling(false);
          }
        },
        modal: { ondismiss: () => setEnrolling(false) },
        prefill: { name: JSON.parse(localStorage.getItem('lms_user') || '{}').name || '' },
        theme: { color: '#2563eb' },
      });

      checkout.on('payment.failed', () => {
        setMessage('Payment failed. No enrollment was created.');
        setEnrolling(false);
      });
      checkout.open();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Enrollment failed');
      setEnrolling(false);
    }
  };

  if (!course) {
    return <div className="auth-shell"><div className="auth-card"><p>{message}</p></div></div>;
  }

  return (
    <div className="auth-shell">
      <article className="course-detail-card">
        <span className="section-label">{course.category || 'General'}</span>
        <h2>{course.name}</h2>
        <p>{course.description}</p>
        <div className="course-detail-row">
          <strong>{course.price ? `INR ${course.price}` : 'Free'}</strong>
          <span>Instructor: {course.instructor?.name || 'LMS instructor'}</span>
        </div>
        {message && <p className="form-message">{message}</p>}
        <div className="form-actions">
          <button className="primary-btn" type="button" onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? 'Enrolling...' : 'Enroll now'}
          </button>
          <Link to="/" className="inline-link">Back to courses</Link>
        </div>
      </article>
    </div>
  );
}

function DashboardPage() {
  const location = useLocation();
  const [enrollments, setEnrollments] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [message, setMessage] = useState(location.state?.message || '');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseForm, setCourseForm] = useState({
    name: '',
    description: '',
    category: 'Development',
    price: '0',
  });
  const currentUser = JSON.parse(localStorage.getItem('lms_user') || '{}');
  const canCreateCourse = ['admin', 'instructor'].includes(currentUser.role);

  useEffect(() => {
    let active = true;

    const loadEnrollments = async () => {
      const token = localStorage.getItem('lms_token');
      if (!token) {
        setMessage('Please login to view your learning dashboard.');
        return;
      }

      try {
        const response = await axios.get(`${API_BASE}/enrollments/my-enrollments`, getAuthConfig());
        if (active) setEnrollments(response.data);
        if (currentUser.role === 'admin') {
          const statsResponse = await axios.get(`${API_BASE}/admin/dashboard`, getAuthConfig());
          if (active) setAdminStats(statsResponse.data);
        }
      } catch (error) {
        if (active) setMessage(error.response?.data?.message || 'Unable to load your enrollments');
      }
    };

    loadEnrollments();
    const refreshTimer = window.setInterval(loadEnrollments, 10000);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  const handleCourseChange = (event) => {
    setCourseForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleCreateCourse = async (event) => {
    event.preventDefault();
    setMessage('Creating course...');

    try {
      const response = await axios.post(
        `${API_BASE}/courses`,
        { ...courseForm, price: Number(courseForm.price) },
        getAuthConfig(),
      );
      setMessage(response.data.message);
      setCourseForm({ name: '', description: '', category: 'Development', price: '0' });
      setShowCourseForm(false);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to create course');
    }
  };

  const statsCards = adminStats ? [
    { label: 'Total Students', value: adminStats.students },
    { label: 'Instructors', value: adminStats.instructors },
    { label: 'Courses', value: adminStats.courses },
    { label: 'Enrollments', value: adminStats.enrollments },
    { label: 'Active Users', value: adminStats.activeUsers },
  ] : [
    { label: 'My Courses', value: enrollments.length },
    { label: 'Learning Progress', value: `${Math.round(enrollments.reduce((total, item) => total + (item.progress || 0), 0) / Math.max(enrollments.length, 1))}%` },
    { label: 'Completed Courses', value: enrollments.filter((item) => item.completed).length },
  ];

  const rows = [
    { name: 'Web Development', students: 420, status: 'Published' },
    { name: 'UI/UX Design', students: 310, status: 'Published' },
    { name: 'Python Basics', students: 260, status: 'Draft' },
    { name: 'Data Science', students: 180, status: 'Published' },
  ];

  return (
    <div className="dashboard-shell">
      <Navigation />
      <div className="dashboard-header">
        <div>
          <span className="section-label">{currentUser.role || 'Student'} dashboard</span>
          <h2>Learning overview</h2>
        </div>
        {canCreateCourse && (
          <button className="primary-btn" type="button" onClick={() => setShowCourseForm((visible) => !visible)}>
            {showCourseForm ? 'Close form' : '+ New Course'}
          </button>
        )}
      </div>

      {message && <div className="success-message">{message}</div>}

      {showCourseForm && (
        <form className="course-form" onSubmit={handleCreateCourse}>
          <div className="form-field">
            <label>Course name</label>
            <input name="name" value={courseForm.name} onChange={handleCourseChange} required placeholder="e.g. React Masterclass" />
          </div>
          <div className="form-field">
            <label>Description</label>
            <textarea name="description" value={courseForm.description} onChange={handleCourseChange} required placeholder="What will students learn?" />
          </div>
          <div className="course-form-row">
            <div className="form-field">
              <label>Category</label>
              <input name="category" value={courseForm.category} onChange={handleCourseChange} required />
            </div>
            <div className="form-field">
              <label>Price in INR</label>
              <input name="price" type="number" min="0" value={courseForm.price} onChange={handleCourseChange} required />
            </div>
          </div>
          <button className="primary-btn" type="submit">Create course</button>
        </form>
      )}

      <section className="enrollment-section">
        <div className="section-head">
          <span className="section-label">My learning</span>
          <h2>{enrollments.length ? 'Continue your courses' : 'No enrolled courses yet'}</h2>
        </div>
        {enrollments.length ? (
          <div className="enrollment-list">
            {enrollments.map((enrollment) => (
              <article key={enrollment._id} className="enrollment-card">
                <div>
                  <span className="section-label">{enrollment.status}</span>
                  <h3>{enrollment.course?.name || 'Course unavailable'}</h3>
                  <p>{enrollment.course?.description || 'Your course content will appear here.'}</p>
                </div>
                <button className="secondary-btn" type="button">Continue learning</button>
              </article>
            ))}
          </div>
        ) : (
          <Link to="/#courses" className="secondary-btn">Browse courses</Link>
        )}
      </section>

      <div className="dashboard-grid">
        {statsCards.map((card) => (
          <div key={card.label} className="dashboard-card">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      {adminStats?.recentRegistrations?.length > 0 && <div className="table-card">
        <h3>Recent registrations</h3>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>{adminStats.recentRegistrations.map((user) => <tr key={user._id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{user.isActive ? 'Active' : 'Inactive'}</td></tr>)}</tbody>
        </table>
      </div>}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Students</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td>{row.students}</td>
                <td><span className="badge">{row.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/course/:courseId" element={<CoursePage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
