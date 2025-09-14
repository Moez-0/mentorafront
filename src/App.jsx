import { BrowserRouter  } from "react-router-dom"
import { Route } from "react-router-dom"
import { Routes } from "react-router-dom"
import WebsiteLayout from "./layouts/WebsiteLayout"
import NotFound from "./pages/NotFound"
import Home from "./pages/Home"
import Courses from "./pages/Courses"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import CourseDetails from "./components/courses/CourseDetails"
import LiveSessions from "./pages/Live"
import LiveSessionDetails from "./components/live/LiveDetails"
import PricingPage from "./pages/Pricing"
import FAQPage from "./pages/res/FAQ"
import CareersPage from "./pages/res/Careers"
import ContactPage from "./pages/res/Contact"
import TermsPage from "./pages/res/TermsPage"
import PrivacyPage from "./pages/res/Privacy"
import AboutPage from "./pages/res/About"
import ProfilePage from "./pages/student/Profile"
import MyCoursesPage from "./pages/student/MyCourses"
import MyLiveSessionsPage from "./pages/student/MyLives"
import SettingsPage from "./pages/student/Settings"
import CourseCheckoutPage from "./pages/course/Checkout"
import CourseLearnPage from "./pages/course/Learn"
import SubscriptionCheckoutPage from "./pages/plan/Subscribe"
import LiveSessionRegisterPage from "./pages/live/Register"
// import LiveSessionPage from "./pages/live/Watch"
import MentorDashboard from "./pages/mentor/MentorDashboard"
import MentorCoursePage from "./pages/mentor/MentorCoursePage"
import MentorCreateCoursePage from "./pages/mentor/MentorCreateCoursePage"
import MentorSessionPage from "./pages/mentor/MentorSessionPage"
import MentorStudentPage from "./pages/mentor/MentorStudentPage"
import MentorEarningsPage from "./pages/mentor/MentorEarningsPage"
import MentorAnalyticsPage from "./pages/mentor/MentorAnalyticsPage"
import MentorCreateSessionPage from "./pages/mentor/MentorCreateSessionPage"
import MentorEditSessionPage from "./pages/mentor/MentorEditSessionPage"
import MentorEditCoursePage from "./pages/mentor/MentorEditCoursePage"
import MentorMessagesPage from "./pages/mentor/MentorMessagesPage"
import MentorStudentsPage from "./pages/mentor/MentorStudentsPage"
import MentorCoursesPage from "./pages/mentor/MentorCoursesPage"
import MentorSessionsPage from "./pages/mentor/MentorSessionsPage"
import CourseContentPage from "./pages/mentor/course/CourseContentPage"
import EditLessonPage from "./pages/mentor/course/EditLessonPage"
import EditModulePage from "./pages/mentor/course/EditModulePage"
import MentorLogin from "./pages/mentor/Login" 
import { AuthProvider } from "./contexts/AuthContext"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { AdminProtectedRoute } from "./components/AdminProtectedRoute"
import { MentorProtectedRoute } from "./components/MentorProtectedRoute"
import { OAuthCallback } from "./pages/OAuthCallback"
import LiveSessionPage from "./pages/live/LiveSessionPage"
import AdminLogin from "./pages/admin/Login"
import AdminDashboard from "./pages/admin/AdminDashboard"
import UsersList from "./pages/admin/UsersList"
import UserForm from "./pages/admin/UserForm"
import CoursesList from "./pages/admin/CoursesList"
import AdminAnalytics from "./pages/admin/AdminAnalytics"
import AdminEarnings from "./pages/admin/AdminEarnings"
import AdminSettings from "./pages/admin/AdminSettings"

function App() {
  

  return (
    <AuthProvider>

    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WebsiteLayout />}>
        {/* Visitor Routes */}
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:id" element={<CourseDetails />} />
          <Route path="live" element={<LiveSessions />} />
          <Route path="live/:id" element={<LiveSessionDetails />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="faq" element={<FAQPage />} />
          <Route path="careers" element={<CareersPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="about" element={<AboutPage />} />
          {/* Candidate ( User ) Routes */}
          <Route path="courses/:id/checkout" element={<CourseCheckoutPage />} />
          <Route path="courses/:id/learn" element={<ProtectedRoute><CourseLearnPage /></ProtectedRoute>} />
          <Route path="subscribe" element={<SubscriptionCheckoutPage />} />
          <Route path="live/:id/register" element={<LiveSessionRegisterPage />} />
          <Route path="live/:id/watch" element={<ProtectedRoute><LiveSessionPage /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="my-courses" element={<ProtectedRoute><MyCoursesPage /></ProtectedRoute>} />
          <Route path="my-live-sessions" element={ <ProtectedRoute><MyLiveSessionsPage /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

          {/* Host ( Mentor ) Routes */}
          <Route path="mentor" element={<MentorProtectedRoute><MentorDashboard /></MentorProtectedRoute>} />
          <Route path="mentor/login" element={<MentorLogin /> } />
          <Route path="mentor/courses" element={<MentorProtectedRoute><MentorCoursesPage /> </MentorProtectedRoute>} />
          <Route path="mentor/courses/:id" element={<MentorProtectedRoute><MentorCoursePage /> </MentorProtectedRoute>} />
          <Route path="mentor/courses/new" element={<MentorProtectedRoute><MentorCreateCoursePage /> </MentorProtectedRoute>} />
          <Route path="mentor/courses/:id/edit" element={<MentorProtectedRoute><MentorEditCoursePage /></MentorProtectedRoute>} />
          <Route path="mentor/courses/:id/content" element={<MentorProtectedRoute><CourseContentPage /></MentorProtectedRoute>} />
          <Route path="mentor/courses/:courseId/modules/new" element={<MentorProtectedRoute><EditModulePage /></MentorProtectedRoute>} />
          <Route path="/mentor/courses/:courseId/modules/:moduleId/edit" element={<MentorProtectedRoute><EditModulePage /></MentorProtectedRoute>} />
          <Route path="mentor/courses/:courseId/modules/:moduleId/lessons/new" element={<MentorProtectedRoute><EditLessonPage /></MentorProtectedRoute>} />
          <Route path="mentor/courses/:courseId/modules/:moduleId/lessons/:lessonId/edit" element={<MentorProtectedRoute><EditLessonPage /></MentorProtectedRoute>} />
          <Route path="mentor/sessions" element={<MentorProtectedRoute><MentorSessionsPage /></MentorProtectedRoute>} />
          <Route path="mentor/sessions/:id" element={<MentorProtectedRoute><MentorSessionPage /></MentorProtectedRoute>} />
          <Route path="mentor/sessions/new" element={<MentorProtectedRoute><MentorCreateSessionPage /></MentorProtectedRoute>} />
          <Route path="mentor/sessions/:id/edit" element={<MentorProtectedRoute><MentorEditSessionPage /></MentorProtectedRoute>} />
          <Route path="mentor/sessions/:id" element={<MentorProtectedRoute><LiveSessionPage /></MentorProtectedRoute>} />
          <Route path="mentor/students" element={<MentorProtectedRoute><MentorStudentsPage /></MentorProtectedRoute>} />
          <Route path="mentor/students/:id" element={<MentorProtectedRoute><MentorStudentPage /></MentorProtectedRoute>} />
          <Route path="mentor/earnings" element={<MentorProtectedRoute><MentorEarningsPage /></MentorProtectedRoute>} />
          <Route path="mentor/analytics" element={<MentorProtectedRoute><MentorAnalyticsPage /></MentorProtectedRoute>} />
          <Route path="mentor/messages" element={<MentorProtectedRoute><MentorMessagesPage /></MentorProtectedRoute>} />
          
  
          {/* Admin Routes */}
          <Route path="admin/login" element={<AdminLogin />} />
          <Route path="admin/dashboard" element={ <AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
          <Route path="admin" element={<AdminLogin />} />
          <Route path="admin/users" element={<AdminProtectedRoute><UsersList /></AdminProtectedRoute>} />
          <Route path="admin/users/new" element={<AdminProtectedRoute><UserForm /></AdminProtectedRoute>} />
          <Route path="admin/users/:id" element={<AdminProtectedRoute><UserForm /></AdminProtectedRoute>} />
          <Route path="admin/courses" element={<AdminProtectedRoute><CoursesList /></AdminProtectedRoute>} />
          <Route path="admin/courses/:id" element={<AdminProtectedRoute><CoursesList /></AdminProtectedRoute>} />
          <Route path="admin/analytics" element={<AdminProtectedRoute><AdminAnalytics /></AdminProtectedRoute>} />
          <Route path="admin/earnings" element={<AdminProtectedRoute><AdminEarnings /></AdminProtectedRoute>} />
          <Route path="admin/settings" element={<AdminProtectedRoute><AdminSettings /></AdminProtectedRoute>} />

          
  

          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    
    </BrowserRouter>
    </AuthProvider>


  )
}

export default App
