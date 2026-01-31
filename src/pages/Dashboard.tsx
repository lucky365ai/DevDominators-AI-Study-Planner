import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import {
  syllabusStorage,
  studyPlanStorage,
  quizStorage,
  incorrectTopicsStorage,
} from "@/lib/storage";
import {
  TrendingUp,
  Target,
  Brain,
  Calendar,
  Clock,
  Award,
  AlertTriangle,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = ["#4BAFFF", "#A56CFF", "#4FF4E6", "#FF6B6B", "#FFD93D"];

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalTopics: 0,
    completedDays: 0,
    totalDays: 0,
    averageScore: 0,
    totalQuizzes: 0,
    weakTopics: [] as { topic: string; count: number }[],
    studyStreak: 0,
  });

  const [quizHistory, setQuizHistory] = useState<{ date: string; score: number }[]>([]);
  const [topicDistribution, setTopicDistribution] = useState<{ name: string; value: number }[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<{ day: string; hours: number }[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const syllabus = syllabusStorage.get();
    const studyPlan = studyPlanStorage.get();
    const quizResults = quizStorage.get();
    const incorrectTopics = incorrectTopicsStorage.get();

    // Calculate stats
    const totalTopics = syllabus?.topics.length || 0;
    const completedDays = studyPlan?.days.filter(d => d.completed).length || 0;
    const totalDays = studyPlan?.days.length || 0;
    const totalQuizzes = quizResults.length;
    const averageScore = quizResults.length > 0
      ? Math.round(quizResults.reduce((sum, q) => sum + (q.score / q.totalQuestions) * 100, 0) / quizResults.length)
      : 0;

    // Sort weak topics by frequency
    const weakTopics = incorrectTopics
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate streak (simplified)
    let streak = 0;
    if (studyPlan) {
      const today = new Date().toISOString().split("T")[0];
      for (let i = studyPlan.days.length - 1; i >= 0; i--) {
        if (studyPlan.days[i].completed) {
          streak++;
        } else if (studyPlan.days[i].date < today) {
          break;
        }
      }
    }

    setStats({
      totalTopics,
      completedDays,
      totalDays,
      averageScore,
      totalQuizzes,
      weakTopics,
      studyStreak: streak,
    });

    // Quiz history for chart
    setQuizHistory(
      quizResults.slice(-7).map(q => ({
        date: new Date(q.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: Math.round((q.score / q.totalQuestions) * 100),
      }))
    );

    // Topic distribution for pie chart
    if (syllabus) {
      setTopicDistribution(
        syllabus.topics.slice(0, 5).map(t => ({
          name: t.name.length > 15 ? t.name.slice(0, 15) + "..." : t.name,
          value: t.subtopics.length + 1,
        }))
      );
    }

    // Weekly progress (mock data for demo)
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    setWeeklyProgress(
      days.map(day => ({
        day,
        hours: Math.floor(Math.random() * 4) + 1,
      }))
    );
  };

  const completionRate = stats.totalDays > 0
    ? Math.round((stats.completedDays / stats.totalDays) * 100)
    : 0;

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              Your <span className="gradient-text">Dashboard</span>
            </h1>
            <p className="text-muted-foreground">
              Track your progress and identify areas for improvement
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Completion Rate", value: `${completionRate}%`, icon: Target, color: "text-primary" },
              { label: "Average Score", value: `${stats.averageScore}%`, icon: Award, color: "text-accent" },
              { label: "Study Streak", value: `${stats.studyStreak} days`, icon: TrendingUp, color: "text-secondary" },
              { label: "Quizzes Taken", value: stats.totalQuizzes, icon: Brain, color: "text-neon-cyan" },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard>
                  <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-lg bg-white/10", stat.color)}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Quiz Score History */}
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Quiz Score Trend
              </h3>
              <div className="h-[250px]">
                {quizHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={quizHistory}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4BAFFF" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#4BAFFF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                      <XAxis dataKey="date" stroke="#666" fontSize={12} />
                      <YAxis stroke="#666" fontSize={12} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1A1D23",
                          border: "1px solid #ffffff10",
                          borderRadius: "8px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#4BAFFF"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorScore)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No quiz data yet</p>
                      <NeonButton
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => navigate("/quiz")}
                      >
                        Take a Quiz
                      </NeonButton>
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Weekly Study Hours */}
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                Weekly Study Hours
              </h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyProgress}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="day" stroke="#666" fontSize={12} />
                    <YAxis stroke="#666" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1A1D23",
                        border: "1px solid #ffffff10",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="hours" fill="#A56CFF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Topic Distribution */}
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-secondary" />
                Topic Distribution
              </h3>
              <div className="h-[250px]">
                {topicDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topicDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {topicDistribution.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1A1D23",
                          border: "1px solid #ffffff10",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No topics yet</p>
                      <NeonButton
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => navigate("/syllabus")}
                      >
                        Add Syllabus
                      </NeonButton>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {topicDistribution.map((topic, index) => (
                  <span
                    key={topic.name}
                    className="flex items-center gap-1 text-xs"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    {topic.name}
                  </span>
                ))}
              </div>
            </GlassCard>

            {/* Weak Topics */}
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Areas to Improve
              </h3>
              {stats.weakTopics.length > 0 ? (
                <div className="space-y-3">
                  {stats.weakTopics.map((topic, index) => (
                    <motion.div
                      key={topic.topic}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-destructive/20 text-destructive text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="text-sm">{topic.topic}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {topic.count} mistake{topic.count > 1 ? "s" : ""}
                      </span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Award className="w-12 h-12 mx-auto mb-2 text-accent opacity-50" />
                    <p>No weak topics identified!</p>
                    <p className="text-sm">Take more quizzes to get insights.</p>
                  </div>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <NeonButton onClick={() => navigate("/study-plan")}>
              <Calendar className="w-4 h-4" />
              View Study Plan
            </NeonButton>
            <NeonButton variant="secondary" onClick={() => navigate("/quiz")}>
              <Brain className="w-4 h-4" />
              Take a Quiz
            </NeonButton>
            <NeonButton variant="accent" onClick={() => navigate("/flashcards")}>
              <BookOpen className="w-4 h-4" />
              Study Flashcards
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
