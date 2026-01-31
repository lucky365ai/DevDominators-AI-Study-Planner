import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Syllabus from "./pages/Syllabus";
import ExamDates from "./pages/ExamDates";
import StudyHours from "./pages/StudyHours";
import StudyPlan from "./pages/StudyPlan";
import Flashcards from "./pages/Flashcards";
import WeeklyQuiz from "./pages/WeeklyQuiz";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/syllabus" element={<Syllabus />} />
          <Route path="/exam-dates" element={<ExamDates />} />
          <Route path="/study-hours" element={<StudyHours />} />
          <Route path="/study-plan" element={<StudyPlan />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/quiz" element={<WeeklyQuiz />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
