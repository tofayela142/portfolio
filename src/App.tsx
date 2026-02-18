import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ModeSwitch from "@/components/layout/ModeSwitch";
import ProtectedRoute from "@/components/admin/ProtectedRoute";

// Pages
import HomePage from "./pages/HomePage";
import Index from "./pages/Index";
import About from "./pages/About";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import Auth from "./pages/Auth";
import AllUsers from "./pages/AllUsers";
import NotFound from "./pages/NotFound";

// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import ProfileEditor from "./pages/admin/ProfileEditor";
import ResumeManager from "./pages/admin/ResumeManager";
import ProjectsManager from "./pages/admin/ProjectsManager";
import BlogManager from "./pages/admin/BlogManager";
import Inbox from "./pages/admin/Inbox";
import CommentsModeration from "./pages/admin/CommentsModeration";
import ThemeEditor from "./pages/admin/ThemeEditor";

// Portfolio Pages
import PortfolioHome from "./pages/portfolio/PortfolioHome";
import PortfolioAbout from "./pages/portfolio/PortfolioAbout";
import PortfolioProjects from "./pages/portfolio/PortfolioProjects";
import PortfolioBlog from "./pages/portfolio/PortfolioBlog";
import PortfolioBlogPost from "./pages/portfolio/PortfolioBlogPost";
import PortfolioContact from "./pages/portfolio/PortfolioContact";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ModeSwitch />
          <Routes>
            {/* Public Pages - Home is Developer demo portfolio */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/all-users" element={<AllUsers />} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/admin/profile" element={<ProtectedRoute><ProfileEditor /></ProtectedRoute>} />
            <Route path="/admin/resume" element={<ProtectedRoute><ResumeManager /></ProtectedRoute>} />
            <Route path="/admin/projects" element={<ProtectedRoute><ProjectsManager /></ProtectedRoute>} />
            <Route path="/admin/blog" element={<ProtectedRoute><BlogManager /></ProtectedRoute>} />
            <Route path="/admin/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
            <Route path="/admin/comments" element={<ProtectedRoute><CommentsModeration /></ProtectedRoute>} />
            <Route path="/admin/theme" element={<ProtectedRoute><ThemeEditor /></ProtectedRoute>} />

            {/* Public Portfolio (per user) */}
            <Route path="/u/:username" element={<PortfolioHome />} />
            <Route path="/u/:username/about" element={<PortfolioAbout />} />
            <Route path="/u/:username/projects" element={<PortfolioProjects />} />
            <Route path="/u/:username/blog" element={<PortfolioBlog />} />
            <Route path="/u/:username/blog/:slug" element={<PortfolioBlogPost />} />
            <Route path="/u/:username/contact" element={<PortfolioContact />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
