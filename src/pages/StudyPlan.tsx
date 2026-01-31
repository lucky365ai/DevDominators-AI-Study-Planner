import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { format, addDays, differenceInDays } from "date-fns";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  syllabusStorage,
  examDatesStorage,
  studyHoursStorage,
  studyPlanStorage,
  summariesStorage,
  type StudyPlan,
  type StudyDay,
  type TopicSummary,
} from "@/lib/storage";
import {
  BookOpen,
  Calendar,
  Clock,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const StudyPlanPage = () => {
  const navigate = useNavigate();
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState<StudyDay | null>(null);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [summaryModal, setSummaryModal] = useState<{
    open: boolean;
    topic: string;
    summary: string;
    loading: boolean;
  }>({
    open: false,
    topic: "",
    summary: "",
    loading: false,
  });

  useEffect(() => {
    const existingPlan = studyPlanStorage.get();
    if (existingPlan) {
      setStudyPlan(existingPlan);
    } else {
      generateStudyPlan();
    }
  }, []);

  const generateStudyPlan = () => {
    const syllabus = syllabusStorage.get();
    const examDates = examDatesStorage.get();
    const preferences = studyHoursStorage.get();

    if (!syllabus || examDates.length === 0 || !preferences) {
      toast({
        title: "Missing information",
        description: "Please complete all previous steps first.",
        variant: "destructive",
      });
      navigate("/syllabus");
      return;
    }

    setIsGenerating(true);

    // Simulate AI generation
    setTimeout(() => {
      const startDate = new Date();
      const examDate = new Date(examDates[0].date);
      const totalDays = differenceInDays(examDate, startDate);
      const topics = syllabus.topics;

      // Calculate study distribution
      const topicsPerDay = Math.ceil(topics.length / (totalDays * 0.7)); // 70% for new topics
      const revisionDays = Math.floor(totalDays * 0.2); // 20% for revision
      const quizDays = Math.floor(totalDays * 0.1); // 10% for quizzes

      const days: StudyDay[] = [];
      let topicIndex = 0;

      for (let day = 0; day < totalDays; day++) {
        const date = addDays(startDate, day);
        const isRevisionDay = day >= totalDays - revisionDays - quizDays && day < totalDays - quizDays;
        const isQuizDay = day >= totalDays - quizDays || (day > 0 && day % 7 === 0);

        if (isQuizDay) {
          days.push({
            day: day + 1,
            date: format(date, "yyyy-MM-dd"),
            subject: syllabus.subject,
            topics: ["Weekly Assessment"],
            estimatedHours: 2,
            type: "quiz",
            completed: false,
          });
        } else if (isRevisionDay) {
          days.push({
            day: day + 1,
            date: format(date, "yyyy-MM-dd"),
            subject: syllabus.subject,
            topics: topics.slice(0, Math.min(3, topics.length)).map(t => t.name),
            estimatedHours: preferences.dailyHours,
            type: "revision",
            completed: false,
          });
        } else {
          const dayTopics: string[] = [];
          for (let i = 0; i < topicsPerDay && topicIndex < topics.length; i++) {
            dayTopics.push(topics[topicIndex].name);
            topicIndex++;
          }

          if (dayTopics.length > 0) {
            days.push({
              day: day + 1,
              date: format(date, "yyyy-MM-dd"),
              subject: syllabus.subject,
              topics: dayTopics,
              estimatedHours: preferences.dailyHours,
              type: "study",
              completed: false,
            });
          }
        }
      }

      const plan: StudyPlan = {
        id: Date.now().toString(),
        subject: syllabus.subject,
        startDate: format(startDate, "yyyy-MM-dd"),
        endDate: format(examDate, "yyyy-MM-dd"),
        days,
        createdAt: new Date().toISOString(),
      };

      studyPlanStorage.set(plan);
      setStudyPlan(plan);
      setIsGenerating(false);

      toast({
        title: "Study plan generated!",
        description: `${days.length} days of structured learning created.`,
      });
    }, 2500);
  };

  const toggleDayCompletion = (dayIndex: number) => {
    if (!studyPlan) return;

    const updatedDays = [...studyPlan.days];
    updatedDays[dayIndex].completed = !updatedDays[dayIndex].completed;

    const updatedPlan = { ...studyPlan, days: updatedDays };
    studyPlanStorage.set(updatedPlan);
    setStudyPlan(updatedPlan);
  };

  const openSummary = async (topic: string) => {
    setSummaryModal({ open: true, topic, summary: "", loading: true });

    // Check cache first
    const syllabus = syllabusStorage.get();
    if (syllabus) {
      const cached = summariesStorage.getByTopic(syllabus.subject, topic);
      if (cached) {
        setSummaryModal(prev => ({ ...prev, summary: cached.summary, loading: false }));
        return;
      }
    }

    // Simulate AI summary generation
    setTimeout(() => {
      const summary = `## ${topic}

### Key Concepts
- **Definition**: ${topic} is a fundamental concept in this subject area that involves understanding core principles and their applications.

- **Main Components**:
  - Component A: Essential building block
  - Component B: Supporting structure
  - Component C: Integration layer

### Important Points
1. Understanding the basics is crucial for advanced topics
2. Practice with real-world examples helps retention
3. Connect concepts to previous learning

### Study Tips
- Create flashcards for key terms
- Draw diagrams to visualize relationships
- Teach the concept to someone else

### Common Mistakes to Avoid
- Don't memorize without understanding
- Make sure to review regularly
- Practice problem-solving, not just reading`;

      if (syllabus) {
        const newSummary: TopicSummary = {
          subject: syllabus.subject,
          topic,
          summary,
          createdAt: new Date().toISOString(),
        };
        summariesStorage.add(newSummary);
      }

      setSummaryModal(prev => ({ ...prev, summary, loading: false }));
    }, 1500);
  };

  const weekDays = studyPlan?.days.slice(currentWeek * 7, (currentWeek + 1) * 7) || [];
  const totalWeeks = studyPlan ? Math.ceil(studyPlan.days.length / 7) : 0;
  const completedDays = studyPlan?.days.filter(d => d.completed).length || 0;
  const progress = studyPlan ? (completedDays / studyPlan.days.length) * 100 : 0;

  if (isGenerating) {
    return (
      <div className="min-h-screen relative">
        <HeroBackground />
        <Navigation />
        <div className="relative z-10 pt-24 flex items-center justify-center min-h-[60vh]">
          <GlassCard className="text-center p-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-block mb-6"
            >
              <Sparkles className="w-16 h-16 text-primary" />
            </motion.div>
            <h2 className="text-2xl font-display font-bold mb-2">
              Generating Your Study Plan
            </h2>
            <p className="text-muted-foreground">
              AI is analyzing your syllabus and creating an optimized schedule...
            </p>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              Your <span className="gradient-text">Study Plan</span>
            </h1>
            <p className="text-muted-foreground">
              {studyPlan?.subject} • {studyPlan?.days.length} days until exam
            </p>
          </motion.div>

          {/* Progress Bar */}
          <GlassCard className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Overall Progress</h3>
                <p className="text-sm text-muted-foreground">
                  {completedDays} of {studyPlan?.days.length} days completed
                </p>
              </div>
              <span className="text-3xl font-bold text-primary">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-3 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-neon rounded-full"
              />
            </div>
          </GlassCard>

          {/* Week Navigation */}
          <div className="flex items-center justify-between mb-6">
            <NeonButton
              variant="ghost"
              size="sm"
              onClick={() => setCurrentWeek(Math.max(0, currentWeek - 1))}
              disabled={currentWeek === 0}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Week
            </NeonButton>
            <span className="text-muted-foreground">
              Week {currentWeek + 1} of {totalWeeks}
            </span>
            <NeonButton
              variant="ghost"
              size="sm"
              onClick={() => setCurrentWeek(Math.min(totalWeeks - 1, currentWeek + 1))}
              disabled={currentWeek >= totalWeeks - 1}
            >
              Next Week
              <ChevronRight className="w-4 h-4" />
            </NeonButton>
          </div>

          {/* Study Days Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
            <AnimatePresence mode="popLayout">
              {weekDays.map((day, index) => (
                <motion.div
                  key={day.day}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <GlassCard
                    className={cn(
                      "cursor-pointer transition-all duration-300",
                      day.completed && "bg-primary/10 border-primary/30",
                      day.type === "quiz" && "bg-secondary/10 border-secondary/30",
                      day.type === "revision" && "bg-accent/10 border-accent/30"
                    )}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Day {day.day}
                        </p>
                        <p className="font-medium">
                          {format(new Date(day.date), "EEE, MMM d")}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleDayCompletion(studyPlan!.days.indexOf(day))}
                        className={cn(
                          "p-2 rounded-lg transition-all",
                          day.completed
                            ? "bg-primary text-primary-foreground"
                            : "bg-white/10 text-muted-foreground hover:bg-white/20"
                        )}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      {day.type === "study" && (
                        <BookOpen className="w-4 h-4 text-primary" />
                      )}
                      {day.type === "revision" && (
                        <RotateCcw className="w-4 h-4 text-accent" />
                      )}
                      {day.type === "quiz" && (
                        <FileText className="w-4 h-4 text-secondary" />
                      )}
                      <span className="text-xs capitalize px-2 py-0.5 rounded-full bg-white/10">
                        {day.type}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {day.estimatedHours}h
                      </span>
                    </div>

                    <div className="space-y-2">
                      {day.topics.map((topic, topicIndex) => (
                        <div
                          key={topicIndex}
                          className="flex items-center justify-between p-2 rounded-lg bg-white/5"
                        >
                          <span className="text-sm truncate flex-1">{topic}</span>
                          {day.type !== "quiz" && (
                            <NeonButton
                              variant="ghost"
                              size="sm"
                              className="ml-2 text-xs h-7 px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                openSummary(topic);
                              }}
                            >
                              <Sparkles className="w-3 h-3 mr-1" />
                              Summary
                            </NeonButton>
                          )}
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4 justify-center">
            <NeonButton variant="outline" onClick={() => navigate("/flashcards")}>
              <BookOpen className="w-4 h-4" />
              Generate Flashcards
            </NeonButton>
            <NeonButton variant="secondary" onClick={() => navigate("/quiz")}>
              <FileText className="w-4 h-4" />
              Take Weekly Quiz
            </NeonButton>
            <NeonButton variant="glass" onClick={generateStudyPlan}>
              <RotateCcw className="w-4 h-4" />
              Regenerate Plan
            </NeonButton>
          </div>
        </div>
      </div>

      {/* Summary Modal */}
      <Dialog open={summaryModal.open} onOpenChange={(open) => setSummaryModal(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-display gradient-text">
              {summaryModal.topic}
            </DialogTitle>
          </DialogHeader>
          {summaryModal.loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="prose prose-invert prose-sm max-w-none"
            >
              {summaryModal.summary.split("\n").map((line, i) => {
                if (line.startsWith("## ")) {
                  return <h2 key={i} className="text-xl font-bold mt-0">{line.slice(3)}</h2>;
                }
                if (line.startsWith("### ")) {
                  return <h3 key={i} className="text-lg font-semibold text-primary mt-4">{line.slice(4)}</h3>;
                }
                if (line.startsWith("- **")) {
                  const [label, content] = line.slice(4).split("**:");
                  return (
                    <p key={i} className="my-1">
                      <strong className="text-accent">{label}:</strong>{content}
                    </p>
                  );
                }
                if (line.startsWith("- ") || line.startsWith("  - ")) {
                  return <li key={i} className="text-muted-foreground">{line.slice(2)}</li>;
                }
                if (line.match(/^\d+\./)) {
                  return <li key={i} className="text-muted-foreground">{line}</li>;
                }
                return line && <p key={i} className="text-muted-foreground">{line}</p>;
              })}
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudyPlanPage;
