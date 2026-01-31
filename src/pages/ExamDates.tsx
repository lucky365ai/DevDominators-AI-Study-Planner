import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import StepIndicator from "@/components/StepIndicator";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { syllabusStorage, examDatesStorage, type ExamDate } from "@/lib/storage";
import { Calendar as CalendarIcon, ArrowRight, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const ExamDatesPage = () => {
  const navigate = useNavigate();
  const [examDate, setExamDate] = useState<Date>();
  const [subject, setSubject] = useState("");

  const steps = [
    { label: "Syllabus", completed: true },
    { label: "Exam Dates", completed: examDate !== undefined },
    { label: "Study Hours", completed: false },
    { label: "Generate Plan", completed: false },
  ];

  useEffect(() => {
    const syllabus = syllabusStorage.get();
    if (syllabus) {
      setSubject(syllabus.subject);
    } else {
      toast({
        title: "No syllabus found",
        description: "Please enter your syllabus first.",
        variant: "destructive",
      });
      navigate("/syllabus");
    }
  }, [navigate]);

  const handleContinue = () => {
    if (!examDate) {
      toast({
        title: "Exam date required",
        description: "Please select your exam date.",
        variant: "destructive",
      });
      return;
    }

    const examDateEntry: ExamDate = {
      subject,
      date: examDate.toISOString(),
    };
    examDatesStorage.set([examDateEntry]);

    toast({
      title: "Exam date saved!",
      description: `Exam for ${subject} set for ${format(examDate, "PPP")}`,
    });

    navigate("/study-hours");
  };

  const today = new Date();
  const daysUntilExam = examDate
    ? Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={1} totalSteps={4} steps={steps} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              When's Your <span className="gradient-text">Exam</span>?
            </h1>
            <p className="text-muted-foreground">
              Select your exam date so we can create an optimized study schedule
            </p>
          </motion.div>

          <GlassCard className="max-w-xl mx-auto">
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-sm text-primary flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4" />
                  Setting exam date for: <strong>{subject}</strong>
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Exam Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      className={cn(
                        "flex h-12 w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm transition-all duration-300",
                        "hover:border-white/20 hover:bg-white/[0.07]",
                        "focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
                        !examDate && "text-muted-foreground"
                      )}
                    >
                      {examDate ? format(examDate, "PPP") : "Select exam date"}
                      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-card border-white/10" align="start">
                    <Calendar
                      mode="single"
                      selected={examDate}
                      onSelect={setExamDate}
                      disabled={(date) => date < today}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {examDate && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Days until exam</span>
                    <span className={cn(
                      "text-2xl font-bold",
                      daysUntilExam < 7 ? "text-destructive" : 
                      daysUntilExam < 30 ? "text-yellow-500" : "text-primary"
                    )}>
                      {daysUntilExam}
                    </span>
                  </div>
                  {daysUntilExam < 7 && (
                    <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Exam is very soon! Consider intensive study sessions.
                    </p>
                  )}
                </motion.div>
              )}

              <NeonButton
                className="w-full"
                size="lg"
                onClick={handleContinue}
                disabled={!examDate}
              >
                Continue to Study Hours
                <ArrowRight className="w-5 h-5" />
              </NeonButton>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default ExamDatesPage;
