import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';

// Import Pages
import { Home } from './pages/Home';
import { Courses } from './pages/Courses';
import { LessonPlayer } from './pages/LessonPlayer';
import { Giveaway } from './pages/Giveaway';
import { Dashboard } from './pages/Dashboard';
import { Certificates } from './pages/Certificates';
import { Internship } from './pages/Internship';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Admin } from './pages/Admin';
import { CertificateVerification } from './pages/CertificateVerification';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// SEO Manager component that updates Titles and Metas on navigation
const ScrollToTopAndSEO = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    // Dynamic titles & descriptions
    let title = "TechWorsh Skill Bootcamp Platform";
    let metaDesc = "Empowering diploma and engineering students with high-yield skills, certifications, and virtual internship tasks.";

    switch (location.pathname) {
      case '/':
        title = "TechWorsh LMS | Learn Skills Before College";
        break;
      case '/courses':
        title = "TechWorsh Courses | Premium & Free Skill Bootcamps";
        metaDesc = "Explore handpicked frontend development, ECET mastering, and full-stack course bootcamps.";
        break;
      case '/giveaway':
        title = "Gleam Giveaway Page | Win Premium Course Bundles";
        metaDesc = "Participate in active giveaways, complete Gleam task verification, and exchange or gift courses.";
        break;
      case '/internship':
        title = "Virtual Internship Portal | Live Task Submissions";
        metaDesc = "Submit real-world projects across Beginner, Intermediate, and Advanced skill tiers.";
        break;
      case '/dashboard':
        title = "Student Dashboard | Tracking Streaks & XP Rewards";
        break;
      case '/about':
        title = "About TechWorsh | Our Core Vision & Mentorship";
        break;
      case '/contact':
        title = "Contact Support | TechWorsh Mentor Cell";
        break;
      case '/admin':
        title = "Admin Console | TechWorsh Database Controller";
        break;
      case '/login':
        title = "Access Student Deck | TechWorsh Portal";
        metaDesc = "Log in securely to access your streaks, virtual internship tasks, and certificate verify canvas.";
        break;
      case '/register':
        title = "Create Student Profile | Start Learning Free";
        metaDesc = "Register your engineering credentials, earn starting XP, and join modern skill bootcamps.";
        break;
      default:
        if (location.pathname.startsWith('/course/')) {
          title = "Course Player | Study Smart & Earn XP";
        } else if (location.pathname.startsWith('/verify-certificate/')) {
          title = "Cyber Certificate Verification Portal | Secure Credentials";
        }
    }

    document.title = title;
    
    // Update Meta Description
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
    meta.content = metaDesc;
  }, [location]);

  return null;
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTopAndSEO />
        <MainLayout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/course/:courseId" element={<LessonPlayer />} />
            <Route path="/giveaway" element={<Giveaway />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/internship" element={<Internship />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/verify-certificate/:certId" element={<CertificateVerification />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </MainLayout>
      </AuthProvider>
    </Router>
  );
}
