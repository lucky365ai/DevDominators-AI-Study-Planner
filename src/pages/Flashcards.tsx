import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeroBackground from "@/components/HeroBackground";
import Navigation from "@/components/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import {
  syllabusStorage,
  flashcardsStorage,
  type Flashcard,
} from "@/lib/storage";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  BookOpen,
  Loader2,
  Check,
  X,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const FlashcardsPage = () => {
  const navigate = useNavigate();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());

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

    const existingCards = flashcardsStorage.get();
    if (existingCards.length > 0) {
      setFlashcards(existingCards);
    } else {
      generateFlashcards();
    }
  }, [navigate]);

  const generateFlashcards = () => {
    const syllabus = syllabusStorage.get();
    if (!syllabus) return;

    setIsGenerating(true);

    // Simulate AI flashcard generation
    setTimeout(() => {
      const newCards: Flashcard[] = [];

      syllabus.topics.forEach((topic, topicIndex) => {
        // Generate 2-3 flashcards per topic
        const questions = [
          {
            q: `What is ${topic.name}?`,
            a: `${topic.name} is a fundamental concept in ${syllabus.subject}. It encompasses ${topic.subtopics.join(", ")}.`,
          },
          {
            q: `List the key components of ${topic.name}.`,
            a: topic.subtopics.length > 0
              ? topic.subtopics.join("\n• ")
              : "Key components include core principles and practical applications.",
          },
          {
            q: `Why is ${topic.name} important in ${syllabus.subject}?`,
            a: `Understanding ${topic.name} is crucial because it forms the foundation for advanced concepts and practical applications in ${syllabus.subject}.`,
          },
        ];

        questions.forEach((qa, qaIndex) => {
          newCards.push({
            id: `${topicIndex}-${qaIndex}`,
            subject: syllabus.subject,
            topic: topic.name,
            question: qa.q,
            answer: qa.a,
          });
        });
      });

      flashcardsStorage.add(newCards);
      setFlashcards(newCards);
      setIsGenerating(false);

      toast({
        title: "Flashcards generated!",
        description: `${newCards.length} flashcards created for your topics.`,
      });
    }, 2000);
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % flashcards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    }, 150);
  };

  const shuffleCards = () => {
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    setFlashcards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    toast({ title: "Cards shuffled!" });
  };

  const markKnown = () => {
    const currentCard = flashcards[currentIndex];
    setKnownCards((prev) => new Set([...prev, currentCard.id]));
    nextCard();
  };

  const markUnknown = () => {
    const currentCard = flashcards[currentIndex];
    setKnownCards((prev) => {
      const newSet = new Set(prev);
      newSet.delete(currentCard.id);
      return newSet;
    });
    nextCard();
  };

  const currentCard = flashcards[currentIndex];
  const progress = flashcards.length > 0 ? ((currentIndex + 1) / flashcards.length) * 100 : 0;
  const knownCount = knownCards.size;

  if (isGenerating) {
    return (
      <div className="min-h-screen relative">
        <HeroBackground />
        <Navigation />
        <div className="relative z-10 pt-24 flex items-center justify-center min-h-[60vh]">
          <GlassCard className="text-center p-12">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-display font-bold mb-2">
              Generating Flashcards
            </h2>
            <p className="text-muted-foreground">
              AI is creating study cards from your syllabus...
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
              <span className="gradient-text">Flashcards</span>
            </h1>
            <p className="text-muted-foreground">
              {flashcards.length} cards • {knownCount} mastered
            </p>
          </motion.div>

          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2 text-sm text-muted-foreground">
              <span>Card {currentIndex + 1} of {flashcards.length}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-neon rounded-full"
              />
            </div>
          </div>

          {/* Flashcard */}
          {currentCard && (
            <div className="mb-8">
              <motion.div
                className="relative h-[400px] cursor-pointer perspective-1000"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentCard.id}-${isFlipped}`}
                    initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="absolute inset-0"
                  >
                    <GlassCard
                      className={cn(
                        "h-full flex flex-col items-center justify-center text-center p-8",
                        knownCards.has(currentCard.id) && "border-primary/50"
                      )}
                      glow={isFlipped ? "cyan" : "blue"}
                    >
                      <span className="absolute top-4 left-4 text-xs px-2 py-1 rounded-full bg-white/10 text-muted-foreground">
                        {currentCard.topic}
                      </span>

                      {knownCards.has(currentCard.id) && (
                        <span className="absolute top-4 right-4 text-xs px-2 py-1 rounded-full bg-primary/20 text-primary flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Mastered
                        </span>
                      )}

                      <span className="text-xs text-muted-foreground mb-4">
                        {isFlipped ? "ANSWER" : "QUESTION"}
                      </span>

                      <p className={cn(
                        "text-xl md:text-2xl font-medium leading-relaxed",
                        isFlipped ? "text-accent" : "text-foreground"
                      )}>
                        {isFlipped ? currentCard.answer : currentCard.question}
                      </p>

                      <span className="absolute bottom-4 text-xs text-muted-foreground">
                        Click to flip
                      </span>
                    </GlassCard>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col gap-4">
            {/* Navigation */}
            <div className="flex items-center justify-center gap-4">
              <NeonButton variant="ghost" size="lg" onClick={prevCard}>
                <ChevronLeft className="w-5 h-5" />
              </NeonButton>

              <NeonButton
                variant="outline"
                size="lg"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <RotateCcw className="w-5 h-5" />
                Flip
              </NeonButton>

              <NeonButton variant="ghost" size="lg" onClick={nextCard}>
                <ChevronRight className="w-5 h-5" />
              </NeonButton>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center gap-4">
              <NeonButton
                variant="glass"
                className="text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={markUnknown}
              >
                <X className="w-4 h-4" />
                Still Learning
              </NeonButton>

              <NeonButton
                variant="glass"
                className="text-primary border-primary/30 hover:bg-primary/10"
                onClick={markKnown}
              >
                <Check className="w-4 h-4" />
                Got It!
              </NeonButton>
            </div>

            {/* Utility buttons */}
            <div className="flex items-center justify-center gap-4 mt-4">
              <NeonButton variant="ghost" size="sm" onClick={shuffleCards}>
                <Shuffle className="w-4 h-4" />
                Shuffle
              </NeonButton>
              <NeonButton variant="ghost" size="sm" onClick={generateFlashcards}>
                <BookOpen className="w-4 h-4" />
                Regenerate
              </NeonButton>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            <GlassCard className="text-center">
              <p className="text-3xl font-bold text-primary">{flashcards.length}</p>
              <p className="text-sm text-muted-foreground">Total Cards</p>
            </GlassCard>
            <GlassCard className="text-center">
              <p className="text-3xl font-bold text-accent">{knownCount}</p>
              <p className="text-sm text-muted-foreground">Mastered</p>
            </GlassCard>
            <GlassCard className="text-center">
              <p className="text-3xl font-bold text-secondary">
                {flashcards.length - knownCount}
              </p>
              <p className="text-sm text-muted-foreground">Remaining</p>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardsPage;
