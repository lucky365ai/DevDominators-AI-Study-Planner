import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonTextarea } from "@/components/ui/neon-input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  syllabusStorage,
  quizStorage,
  incorrectTopicsStorage,
  summariesStorage,
  type QuizQuestion,
  type QuizResult,
  type TopicSummary,
} from "@/lib/storage";
import {
  FileQuestion,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  Send,
  BookOpen,
  RefreshCw,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const WeeklyQuizPage = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [revisionModal, setRevisionModal] = useState<{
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
    const syllabus = syllabusStorage.get();
    if (!syllabus) {
      toast({
        title: "No syllabus found",
        description: "Please enter your syllabus first.",
        variant: "destructive",
      });
      navigate("/syllabus");
      return;
    }

    generateQuiz();
  }, [navigate]);

  const generateQuiz = () => {
    const syllabus = syllabusStorage.get();
    if (!syllabus) return;

    setIsGenerating(true);
    setIsSubmitted(false);
    setResult(null);
    setAnswers({});

    // Simulate AI quiz generation
    setTimeout(() => {
      const generatedQuestions: QuizQuestion[] = [];

      // Generate 5-10 MCQs
      syllabus.topics.slice(0, 5).forEach((topic, index) => {
        generatedQuestions.push({
          id: `mcq-${index}`,
          type: "mcq",
          topic: topic.name,
          question: `Which of the following best describes ${topic.name}?`,
          options: [
            `A fundamental concept in ${syllabus.subject} related to ${topic.subtopics[0] || "core principles"}`,
            `An advanced technique for implementing ${topic.subtopics[1] || "complex systems"}`,
            `A deprecated approach to ${topic.name.toLowerCase()}`,
            `None of the above`,
          ],
          correctAnswer: `A fundamental concept in ${syllabus.subject} related to ${topic.subtopics[0] || "core principles"}`,
          explanation: `${topic.name} is indeed a fundamental concept. It encompasses ${topic.subtopics.join(", ") || "various important aspects"}.`,
        });
      });

      // Generate 2 short answer questions
      const shortTopics = syllabus.topics.slice(0, 2);
      shortTopics.forEach((topic, index) => {
        generatedQuestions.push({
          id: `short-${index}`,
          type: "short",
          topic: topic.name,
          question: `Briefly explain the key components of ${topic.name}.`,
          correctAnswer: topic.subtopics.join(", ") || "Core principles and applications",
          explanation: `The key components include: ${topic.subtopics.join(", ") || "fundamental concepts and their practical applications"}.`,
        });
      });

      // Generate 1 long answer question
      if (syllabus.topics.length > 0) {
        const mainTopic = syllabus.topics[0];
        generatedQuestions.push({
          id: "long-0",
          type: "long",
          topic: mainTopic.name,
          question: `Discuss the importance of ${mainTopic.name} in ${syllabus.subject}. Include examples and explain its practical applications.`,
          correctAnswer: `${mainTopic.name} is crucial because it forms the foundation of ${syllabus.subject}. Key aspects include ${mainTopic.subtopics.join(", ")}.`,
          explanation: `A comprehensive answer should cover the definition, key components, importance, and real-world applications of ${mainTopic.name}.`,
        });
      }

      setQuestions(generatedQuestions);
      setIsGenerating(false);

      toast({
        title: "Quiz generated!",
        description: `${generatedQuestions.length} questions ready.`,
      });
    }, 2000);
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const submitQuiz = () => {
    const syllabus = syllabusStorage.get();
    if (!syllabus) return;

    // Calculate score
    let correct = 0;
    const incorrectTopics: string[] = [];

    questions.forEach((question) => {
      const userAnswer = answers[question.id] || "";
      if (question.type === "mcq") {
        if (userAnswer === question.correctAnswer) {
          correct++;
        } else {
          incorrectTopics.push(question.topic);
        }
      } else {
        // For short/long answers, check if key terms are present
        const keywords = question.correctAnswer.toLowerCase().split(/[,\s]+/);
        const matchCount = keywords.filter(kw => 
          userAnswer.toLowerCase().includes(kw)
        ).length;
        if (matchCount >= keywords.length * 0.5) {
          correct++;
        } else {
          incorrectTopics.push(question.topic);
        }
      }
    });

    const quizResult: QuizResult = {
      id: Date.now().toString(),
      subject: syllabus.subject,
      date: new Date().toISOString(),
      score: correct,
      totalQuestions: questions.length,
      incorrectTopics: [...new Set(incorrectTopics)],
      questions,
      userAnswers: answers,
    };

    quizStorage.add(quizResult);
    incorrectTopicsStorage.add(incorrectTopics);

    setResult(quizResult);
    setIsSubmitted(true);

    toast({
      title: "Quiz submitted!",
      description: `You scored ${correct}/${questions.length}`,
    });
  };

  const openRevision = async (topic: string) => {
    setRevisionModal({ open: true, topic, summary: "", loading: true });

    const syllabus = syllabusStorage.get();
    if (syllabus) {
      const cached = summariesStorage.getByTopic(syllabus.subject, topic);
      if (cached) {
        setRevisionModal(prev => ({ ...prev, summary: cached.summary, loading: false }));
        return;
      }
    }

    // Generate summary
    setTimeout(() => {
      const summary = `## Revision: ${topic}

### Quick Review
This topic covers essential concepts that you should master for your exam.

### Key Points to Remember
• Focus on understanding the core principles
• Practice with examples
• Connect to related topics

### Common Mistakes
1. Not understanding the fundamentals
2. Memorizing without comprehension
3. Skipping practice problems

### Action Items
- Review your notes on this topic
- Create flashcards for key terms
- Do practice questions`;

      if (syllabus) {
        const newSummary: TopicSummary = {
          subject: syllabus.subject,
          topic,
          summary,
          createdAt: new Date().toISOString(),
        };
        summariesStorage.add(newSummary);
      }

      setRevisionModal(prev => ({ ...prev, summary, loading: false }));
    }, 1500);
  };

  const scorePercentage = result ? (result.score / result.totalQuestions) * 100 : 0;

  if (isGenerating) {
    return (
      <div className="min-h-screen relative">
        <HeroBackground />
        <Navigation />
        <div className="relative z-10 pt-24 flex items-center justify-center min-h-[60vh]">
          <GlassCard className="text-center p-12">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-display font-bold mb-2">
              Generating Quiz
            </h2>
            <p className="text-muted-foreground">
              AI is creating questions based on your syllabus...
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
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-display font-bold mb-4">
              Weekly <span className="gradient-text">Quiz</span>
            </h1>
            <p className="text-muted-foreground">
              {questions.length} questions • Answer all questions before submitting
            </p>
          </motion.div>

          {/* Score Display (after submission) */}
          {isSubmitted && result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8"
            >
              <GlassCard
                glow={scorePercentage >= 70 ? "cyan" : scorePercentage >= 50 ? "blue" : "purple"}
                className="text-center"
              >
                <h2 className="text-6xl font-bold mb-2">
                  <span className={cn(
                    scorePercentage >= 70 ? "text-accent" :
                    scorePercentage >= 50 ? "text-primary" : "text-destructive"
                  )}>
                    {result.score}
                  </span>
                  <span className="text-muted-foreground">/{result.totalQuestions}</span>
                </h2>
                <p className="text-xl text-muted-foreground">
                  {scorePercentage >= 70 ? "Excellent work!" :
                   scorePercentage >= 50 ? "Good effort!" : "Keep practicing!"}
                </p>
                <div className="flex justify-center gap-4 mt-6">
                  <NeonButton variant="outline" onClick={generateQuiz}>
                    <RefreshCw className="w-4 h-4" />
                    Take Another Quiz
                  </NeonButton>
                  <NeonButton onClick={() => navigate("/dashboard")}>
                    View Dashboard
                  </NeonButton>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Questions */}
          <div className="space-y-6">
            {questions.map((question, index) => {
              const userAnswer = answers[question.id] || "";
              const isCorrect = isSubmitted && (
                question.type === "mcq" 
                  ? userAnswer === question.correctAnswer
                  : question.correctAnswer.toLowerCase().split(/[,\s]+/).filter(kw => 
                      userAnswer.toLowerCase().includes(kw)
                    ).length >= question.correctAnswer.toLowerCase().split(/[,\s]+/).length * 0.5
              );

              return (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <GlassCard
                    className={cn(
                      isSubmitted && isCorrect && "border-accent/50",
                      isSubmitted && !isCorrect && "border-destructive/50"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold shrink-0",
                        question.type === "mcq" ? "bg-primary/20 text-primary" :
                        question.type === "short" ? "bg-secondary/20 text-secondary" :
                        "bg-accent/20 text-accent"
                      )}>
                        {index + 1}
                      </span>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-muted-foreground">
                            {question.topic}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-muted-foreground capitalize">
                            {question.type === "mcq" ? "Multiple Choice" :
                             question.type === "short" ? "Short Answer" : "Long Answer"}
                          </span>
                          {isSubmitted && (
                            isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-accent" />
                            ) : (
                              <XCircle className="w-4 h-4 text-destructive" />
                            )
                          )}
                        </div>

                        <p className="font-medium mb-4">{question.question}</p>

                        {question.type === "mcq" && question.options && (
                          <div className="space-y-2">
                            {question.options.map((option, optIndex) => (
                              <label
                                key={optIndex}
                                className={cn(
                                  "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                  userAnswer === option
                                    ? "bg-primary/20 border-primary"
                                    : "bg-white/5 border-white/10 hover:bg-white/10",
                                  isSubmitted && option === question.correctAnswer && "bg-accent/20 border-accent",
                                  isSubmitted && userAnswer === option && option !== question.correctAnswer && "bg-destructive/20 border-destructive",
                                  isSubmitted && "cursor-default"
                                )}
                              >
                                <input
                                  type="radio"
                                  name={question.id}
                                  value={option}
                                  checked={userAnswer === option}
                                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                  disabled={isSubmitted}
                                  className="w-4 h-4 accent-primary"
                                />
                                <span className="text-sm">{option}</span>
                              </label>
                            ))}
                          </div>
                        )}

                        {question.type === "short" && (
                          <NeonTextarea
                            placeholder="Enter your answer..."
                            className="min-h-[80px]"
                            value={userAnswer}
                            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                            disabled={isSubmitted}
                          />
                        )}

                        {question.type === "long" && (
                          <NeonTextarea
                            placeholder="Write a detailed answer..."
                            className="min-h-[150px]"
                            value={userAnswer}
                            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                            disabled={isSubmitted}
                          />
                        )}

                        {/* Show explanation after submission */}
                        {isSubmitted && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10"
                          >
                            <p className="text-sm text-muted-foreground mb-2">
                              <strong className="text-foreground">Explanation:</strong> {question.explanation}
                            </p>
                            {!isCorrect && (
                              <NeonButton
                                variant="glass"
                                size="sm"
                                className="mt-2"
                                onClick={() => openRevision(question.topic)}
                              >
                                <RotateCcw className="w-4 h-4" />
                                Revise This Topic
                              </NeonButton>
                            )}
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>

          {/* Submit Button */}
          {!isSubmitted && questions.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 text-center"
            >
              <NeonButton
                size="xl"
                onClick={submitQuiz}
                disabled={Object.keys(answers).length === 0}
              >
                <Send className="w-5 h-5" />
                Submit Quiz
              </NeonButton>
              <p className="text-sm text-muted-foreground mt-2">
                {Object.keys(answers).length}/{questions.length} questions answered
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Revision Modal */}
      <Dialog open={revisionModal.open} onOpenChange={(open) => setRevisionModal(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-display flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <span className="gradient-text">{revisionModal.topic}</span>
            </DialogTitle>
          </DialogHeader>
          {revisionModal.loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="prose prose-invert prose-sm max-w-none"
            >
              {revisionModal.summary.split("\n").map((line, i) => {
                if (line.startsWith("## ")) {
                  return <h2 key={i} className="text-xl font-bold mt-0">{line.slice(3)}</h2>;
                }
                if (line.startsWith("### ")) {
                  return <h3 key={i} className="text-lg font-semibold text-primary mt-4">{line.slice(4)}</h3>;
                }
                if (line.startsWith("• ") || line.startsWith("- ")) {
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

export default WeeklyQuizPage;
