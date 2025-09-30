import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, CheckCircle, XCircle } from "lucide-react";
import { addDocument, getUserDocuments } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface Question {
  id: number;
  question: string;
  options: string[];
  correct: number;
  points: number;
}

const questions: Question[] = [
  {
    id: 1,
    question: "What is the best time to water crops?",
    options: ["Morning", "Afternoon", "Evening", "Night"],
    correct: 0,
    points: 10
  },
  {
    id: 2,
    question: "Which is an organic fertilizer?",
    options: ["Urea", "Compost", "DAP", "NPK"],
    correct: 1,
    points: 10
  },
  {
    id: 3,
    question: "Crop rotation helps in:",
    options: ["Soil fertility", "Pest control", "Both", "Neither"],
    correct: 2,
    points: 15
  }
];

export const Quiz = () => {
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  const handleAnswer = async (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    
    setTimeout(async () => {
      const isCorrect = answerIndex === questions[currentQuestion].correct;
      if (isCorrect) {
        setScore(prev => prev + questions[currentQuestion].points);
      }
      
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        setQuizComplete(true);
        // Save quiz result
        if (user) {
          await addDocument('quiz_results', {
            userId: user.email,
            score: score + (isCorrect ? questions[currentQuestion].points : 0),
            totalQuestions: questions.length,
            completedAt: new Date()
          });
        }
      }
    }, 1500);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizComplete(false);
  };

  if (quizComplete) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Quiz Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-4xl font-bold text-primary">{score} Points</div>
          <p className="text-muted-foreground">
            You scored {score} out of {questions.reduce((sum, q) => sum + q.points, 0)} points!
          </p>
          <Button onClick={resetQuiz} className="w-full">
            Take Quiz Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Daily Quiz</CardTitle>
          <div className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>
        <Progress value={progress} className="w-full" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-lg font-medium">{question.question}</div>
        
        <div className="grid gap-3">
          {question.options.map((option, index) => (
            <Button
              key={index}
              variant={selectedAnswer === index ? "default" : "outline"}
              className={`justify-start h-auto p-4 ${
                selectedAnswer !== null
                  ? index === question.correct
                    ? "bg-green-100 border-green-500 text-green-700"
                    : selectedAnswer === index
                    ? "bg-red-100 border-red-500 text-red-700"
                    : ""
                  : ""
              }`}
              onClick={() => selectedAnswer === null && handleAnswer(index)}
              disabled={selectedAnswer !== null}
            >
              <div className="flex items-center gap-2">
                {selectedAnswer !== null && (
                  <>
                    {index === question.correct && <CheckCircle className="h-4 w-4" />}
                    {selectedAnswer === index && index !== question.correct && <XCircle className="h-4 w-4" />}
                  </>
                )}
                {option}
              </div>
            </Button>
          ))}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Points: {question.points} | Current Score: {score}
        </div>
      </CardContent>
    </Card>
  );
};