import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput, NeonTextarea } from "@/components/ui/neon-input";
import StepIndicator from "@/components/StepIndicator";
import { syllabusStorage, type Syllabus, type Topic } from "@/lib/storage";
import { BookOpen, Sparkles, ArrowRight, Loader2, Plus, X, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const SyllabusPage = () => {
  const navigate = useNavigate();
  const [subjectName, setSubjectName] = useState("");
  const [syllabusText, setSyllabusText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedTopics, setExtractedTopics] = useState<Topic[]>([]);
  const [showReview, setShowReview] = useState(false);

  const steps = [
    { label: "Syllabus", completed: extractedTopics.length > 0 },
    { label: "Exam Dates", completed: false },
    { label: "Study Hours", completed: false },
    { label: "Generate Plan", completed: false },
  ];

  const extractSyllabus = async () => {
    if (!subjectName.trim()) {
      toast({
        title: "Subject name required",
        description: "Please enter the subject name before extracting topics.",
        variant: "destructive",
      });
      return;
    }

    if (!syllabusText.trim()) {
      toast({
        title: "Syllabus required",
        description: "Please paste your syllabus content.",
        variant: "destructive",
      });
      return;
    }

    setIsExtracting(true);

    // Simulate AI extraction (will be replaced with real AI later)
    setTimeout(() => {
      const lines = syllabusText.split("\n").filter(line => line.trim());
      const topics: Topic[] = [];
      let currentTopic: Topic | null = null;

      lines.forEach(line => {
        const trimmedLine = line.trim();
        
        // Check if it's a main topic (starts with number or is capitalized)
        if (/^(\d+[\.\)]?\s*|[A-Z][A-Z\s]+:?)/.test(trimmedLine) || 
            (trimmedLine.length > 0 && !trimmedLine.startsWith("-") && !trimmedLine.startsWith("•"))) {
          if (currentTopic && currentTopic.subtopics.length === 0) {
            currentTopic.subtopics.push("General overview");
          }
          currentTopic = {
            name: trimmedLine.replace(/^(\d+[\.\)]\s*|[A-Z]+:\s*)/, "").trim(),
            subtopics: [],
          };
          if (currentTopic.name) {
            topics.push(currentTopic);
          }
        } else if (currentTopic && (trimmedLine.startsWith("-") || trimmedLine.startsWith("•"))) {
          currentTopic.subtopics.push(trimmedLine.replace(/^[-•]\s*/, ""));
        }
      });

      // If no topics were extracted, create basic structure
      if (topics.length === 0) {
        const words = syllabusText.split(/\s+/).filter(w => w.length > 3);
        const uniqueTopics = [...new Set(words.slice(0, 5))];
        uniqueTopics.forEach(word => {
          topics.push({
            name: word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
            subtopics: ["Introduction", "Key concepts"],
          });
        });
      }

      setExtractedTopics(topics);
      setShowReview(true);
      setIsExtracting(false);
      
      toast({
        title: "Topics extracted!",
        description: `Found ${topics.length} topics. Review and confirm.`,
      });
    }, 2000);
  };

  const handleConfirm = () => {
    const syllabus: Syllabus = {
      subject: subjectName,
      topics: extractedTopics,
      rawText: syllabusText,
      createdAt: new Date().toISOString(),
    };
    syllabusStorage.set(syllabus);
    
    toast({
      title: "Syllabus saved!",
      description: "Proceeding to exam dates...",
    });
    
    navigate("/exam-dates");
  };

  const removeTopic = (index: number) => {
    setExtractedTopics(topics => topics.filter((_, i) => i !== index));
  };

  const addSubtopic = (topicIndex: number, subtopic: string) => {
    setExtractedTopics(topics =>
      topics.map((topic, i) =>
        i === topicIndex
          ? { ...topic, subtopics: [...topic.subtopics, subtopic] }
          : topic
      )
    );
  };

  return (
    <div className="min-h-screen relative">
      <HeroBackground />
      <Navigation />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={0} totalSteps={4} steps={steps} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              Enter Your <span className="gradient-text">Syllabus</span>
            </h1>
            <p className="text-muted-foreground">
              Paste your syllabus content and let AI extract the topics for you
            </p>
          </motion.div>

          {!showReview ? (
            <GlassCard className="max-w-2xl mx-auto">
              <div className="space-y-6">
                <NeonInput
                  label="Subject Name"
                  placeholder="e.g., Operating Systems, Data Structures"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                />

                <NeonTextarea
                  label="Syllabus Content"
                  placeholder="Paste your syllabus here...

Example:
1. Introduction to Operating Systems
   - Definition and purpose
   - Types of operating systems
   
2. Process Management
   - Process states
   - Scheduling algorithms"
                  className="min-h-[300px]"
                  value={syllabusText}
                  onChange={(e) => setSyllabusText(e.target.value)}
                />

                <NeonButton
                  className="w-full"
                  size="lg"
                  onClick={extractSyllabus}
                  disabled={isExtracting}
                >
                  {isExtracting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Extracting Topics...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Extract Topics with AI
                    </>
                  )}
                </NeonButton>
              </div>
            </GlassCard>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <GlassCard>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold">{subjectName}</h2>
                    <p className="text-sm text-muted-foreground">
                      {extractedTopics.length} topics extracted
                    </p>
                  </div>
                  <NeonButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReview(false)}
                  >
                    Edit Syllabus
                  </NeonButton>
                </div>

                <div className="space-y-4">
                  {extractedTopics.map((topic, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/20 text-primary text-xs font-bold">
                            {index + 1}
                          </span>
                          <h3 className="font-medium">{topic.name}</h3>
                        </div>
                        <button
                          onClick={() => removeTopic(index)}
                          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 ml-8">
                        {topic.subtopics.map((subtopic, subIndex) => (
                          <span
                            key={subIndex}
                            className="px-2 py-1 text-xs rounded-lg bg-white/5 text-muted-foreground"
                          >
                            {subtopic}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>

              <div className="flex gap-4">
                <NeonButton
                  variant="ghost"
                  size="lg"
                  className="flex-1"
                  onClick={() => {
                    setExtractedTopics([]);
                    setShowReview(false);
                  }}
                >
                  Start Over
                </NeonButton>
                <NeonButton
                  size="lg"
                  className="flex-1"
                  onClick={handleConfirm}
                >
                  <Check className="w-5 h-5" />
                  Confirm & Continue
                </NeonButton>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SyllabusPage;
