import { Navigate, Route, Routes } from "react-router-dom";
import AdminCollectionPage from "./admin/AdminCollectionPage.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import AdminLoginPage from "./admin/AdminLoginPage.jsx";
import AdminMessagesPage from "./admin/AdminMessagesPage.jsx";
import AdminOverviewPage from "./admin/AdminOverviewPage.jsx";
import AdminProfilePage from "./admin/AdminProfilePage.jsx";
import AdminSocialLinksPage from "./admin/AdminSocialLinksPage.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import HomePage from "./pages/HomePage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route
            path="experience"
            element={<AdminCollectionPage table="experience" />}
          />
          <Route path="skills" element={<AdminCollectionPage table="skills" />} />
          <Route
            path="projects"
            element={<AdminCollectionPage table="projects" />}
          />
          <Route
            path="education"
            element={<AdminCollectionPage table="education" />}
          />
          <Route
            path="certifications"
            element={<AdminCollectionPage table="certifications" />}
          />
          <Route path="social-links" element={<AdminSocialLinksPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AuthProvider>
  );
}
