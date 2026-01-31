import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import StepIndicator from "@/components/StepIndicator";
import { Slider } from "@/components/ui/slider";
import { 
  syllabusStorage, 
  examDatesStorage, 
  studyHoursStorage,
  type StudyPreferences 
} from "@/lib/storage";
import { Clock, Sun, Sunset, Moon, ArrowRight, Coffee } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const timePreferences = [
  { id: "morning", label: "Morning", icon: Sun, description: "6 AM - 12 PM" },
  { id: "afternoon", label: "Afternoon", icon: Sunset, description: "12 PM - 6 PM" },
  { id: "evening", label: "Evening", icon: Moon, description: "6 PM - 12 AM" },
] as const;

const StudyHoursPage = () => {
  const navigate = useNavigate();
  const [dailyHours, setDailyHours] = useState(3);
  const [preferredTime, setPreferredTime] = useState<"morning" | "afternoon" | "evening">("morning");
  const [breakDuration, setBreakDuration] = useState(15);

  const steps = [
    { label: "Syllabus", completed: true },
    { label: "Exam Dates", completed: true },
    { label: "Study Hours", completed: dailyHours > 0 },
    { label: "Generate Plan", completed: false },
  ];

  useEffect(() => {
    const syllabus = syllabusStorage.get();
    const examDates = examDatesStorage.get();

    if (!syllabus) {
      toast({
        title: "No syllabus found",
        description: "Please enter your syllabus first.",
        variant: "destructive",
      });
      navigate("/syllabus");
      return;
    }

    if (examDates.length === 0) {
      toast({
        title: "No exam date set",
        description: "Please set your exam date first.",
        variant: "destructive",
      });
      navigate("/exam-dates");
    }
  }, [navigate]);

  const handleContinue = () => {
    const preferences: StudyPreferences = {
      dailyHours,
      preferredTime,
      breakDuration,
    };
    studyHoursStorage.set(preferences);

    toast({
      title: "Preferences saved!",
      description: "Generating your personalized study plan...",
    });

    navigate("/study-plan");
  };

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={2} totalSteps={4} steps={steps} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              Your <span className="gradient-text">Study Schedule</span>
            </h1>
            <p className="text-muted-foreground">
              Tell us about your daily study availability
            </p>
          </motion.div>

          <div className="max-w-xl mx-auto space-y-6">
            {/* Daily Hours */}
            <GlassCard>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      Daily Study Hours
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      How many hours can you study each day?
                    </p>
                  </div>
                  <span className="text-3xl font-bold text-primary">
                    {dailyHours}h
                  </span>
                </div>

                <Slider
                  value={[dailyHours]}
                  onValueChange={(value) => setDailyHours(value[0])}
                  min={1}
                  max={12}
                  step={1}
                  className="py-4"
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 hour</span>
                  <span>12 hours</span>
                </div>
              </div>
            </GlassCard>

            {/* Preferred Time */}
            <GlassCard>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">Preferred Study Time</h3>
                  <p className="text-sm text-muted-foreground">
                    When are you most productive?
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {timePreferences.map((time) => (
                    <motion.button
                      key={time.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setPreferredTime(time.id)}
                      className={cn(
                        "p-4 rounded-xl border transition-all duration-300 text-center",
                        preferredTime === time.id
                          ? "bg-primary/20 border-primary text-primary"
                          : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                      )}
                    >
                      <time.icon className="w-6 h-6 mx-auto mb-2" />
                      <p className="font-medium text-sm">{time.label}</p>
                      <p className="text-xs opacity-70">{time.description}</p>
                    </motion.button>
                  ))}
                </div>
              </div>
            </GlassCard>

            {/* Break Duration */}
            <GlassCard>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold flex items-center gap-2">
                      <Coffee className="w-5 h-5 text-accent" />
                      Break Duration
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      How long should your study breaks be?
                    </p>
                  </div>
                  <span className="text-3xl font-bold text-accent">
                    {breakDuration}m
                  </span>
                </div>

                <Slider
                  value={[breakDuration]}
                  onValueChange={(value) => setBreakDuration(value[0])}
                  min={5}
                  max={30}
                  step={5}
                  className="py-4"
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>5 min</span>
                  <span>30 min</span>
                </div>
              </div>
            </GlassCard>

            <NeonButton
              className="w-full"
              size="lg"
              onClick={handleContinue}
            >
              Generate Study Plan
              <ArrowRight className="w-5 h-5" />
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyHoursPage;
