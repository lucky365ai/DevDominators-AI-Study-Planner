import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import { NeonButton } from "@/components/ui/neon-button";
import { GlassCard } from "@/components/ui/glass-card";
import {
  BookOpen,
  Brain,
  BarChart3,
  Sparkles,
  ArrowRight,
  Zap,
  Target,
  Clock,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description: "Intelligent syllabus parsing that understands your curriculum",
    color: "neon-blue",
  },
  {
    icon: Target,
    title: "Smart Study Plans",
    description: "Personalized schedules based on your exam dates and availability",
    color: "neon-purple",
  },
  {
    icon: Zap,
    title: "Active Learning",
    description: "Flashcards and quizzes to reinforce your understanding",
    color: "neon-cyan",
  },
  {
    icon: BarChart3,
    title: "Progress Tracking",
    description: "Visual analytics to identify weak areas and track improvement",
    color: "neon-blue",
  },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <HeroBackground />

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">
                AI-Powered Study Planning
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight"
            >
              Study Smarter,
              <br />
              <span className="gradient-text">Not Harder</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            >
              Transform your syllabus into a personalized study plan with AI.
              Track progress, generate flashcards, and ace your exams.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <NeonButton
                size="xl"
                onClick={() => navigate("/syllabus")}
                className="group"
              >
                Get Started
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </NeonButton>
              <NeonButton
                variant="glass"
                size="xl"
                onClick={() => navigate("/dashboard")}
              >
                View Dashboard
              </NeonButton>
            </motion.div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2"
            >
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-primary"
              />
            </motion.div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Everything You Need to{" "}
                <span className="gradient-text">Excel</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our AI-powered platform adapts to your learning style and schedule
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                >
                  <GlassCard
                    glow={feature.color === "neon-blue" ? "blue" : feature.color === "neon-purple" ? "purple" : "cyan"}
                    className="h-full hover:scale-[1.02] transition-transform duration-300"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`p-3 rounded-xl ${
                          feature.color === "neon-blue"
                            ? "bg-neon-blue/20 text-neon-blue"
                            : feature.color === "neon-purple"
                            ? "bg-neon-purple/20 text-neon-purple"
                            : "bg-neon-cyan/20 text-neon-cyan"
                        }`}
                      >
                        <feature.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <GlassCard className="text-center p-12 gradient-border">
              <BookOpen className="w-16 h-16 mx-auto mb-6 text-primary" />
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Ready to Transform Your Study Routine?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Upload your syllabus and let AI create a personalized study plan
                tailored to your goals and schedule.
              </p>
              <NeonButton size="xl" onClick={() => navigate("/syllabus")}>
                Start Planning Now
                <ArrowRight className="w-5 h-5" />
              </NeonButton>
            </GlassCard>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="py-8 px-4 border-t border-white/10">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-neon flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-background" />
              </div>
              <span className="font-display font-bold gradient-text">
                AI Study Planner
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with AI • Designed for Students
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
