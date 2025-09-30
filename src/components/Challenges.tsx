import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Droplets, Leaf, Sprout, Clock, CheckCircle, Trophy } from "lucide-react";
import { addDocument, getUserDocuments } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: any;
  points: number;
  target: number;
  progress: number;
  completed: boolean;
  type: string;
  color: string;
  bgColor: string;
}

const dailyChallenges = [
  {
    id: "water_save",
    title: "Water Conservation",
    description: "Save water by using drip irrigation techniques",
    icon: Droplets,
    points: 150,
    target: 1,
    type: "conservation",
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    id: "organic_fertilizer",
    title: "Go Organic",
    description: "Use organic fertilizer instead of chemical ones",
    icon: Leaf,
    points: 200,
    target: 1,
    type: "organic",
    color: "text-green-500",
    bgColor: "bg-green-500/10"
  },
  {
    id: "crop_rotation",
    title: "Crop Rotation",
    description: "Plan crop rotation for next season",
    icon: Sprout,
    points: 250,
    target: 1,
    type: "planning",
    color: "text-primary",
    bgColor: "bg-primary/10"
  }
];

export const Challenges = () => {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [completedToday, setCompletedToday] = useState<string[]>([]);

  useEffect(() => {
    const loadChallenges = async () => {
      if (!user) return;
      
      const today = new Date().toDateString();
      const userChallenges = await getUserDocuments('daily_challenges', user.email);
      const todayCompleted = userChallenges
        .filter((c: any) => new Date(c.completedAt.seconds * 1000).toDateString() === today)
        .map((c: any) => c.challengeId);
      
      setCompletedToday(todayCompleted);
      
      const challengesWithProgress = dailyChallenges.map(challenge => ({
        ...challenge,
        progress: todayCompleted.includes(challenge.id) ? challenge.target : 0,
        completed: todayCompleted.includes(challenge.id)
      }));
      
      setChallenges(challengesWithProgress);
    };
    
    loadChallenges();
  }, [user]);

  const completeChallenge = async (challengeId: string) => {
    if (!user) return;
    
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge || challenge.completed) return;
    
    await addDocument('daily_challenges', {
      userId: user.email,
      challengeId,
      points: challenge.points,
      completedAt: new Date()
    });
    
    setChallenges(prev => prev.map(c => 
      c.id === challengeId 
        ? { ...c, progress: c.target, completed: true }
        : c
    ));
    
    setCompletedToday(prev => [...prev, challengeId]);
  };

  const totalPointsToday = challenges
    .filter(c => c.completed)
    .reduce((sum, c) => sum + c.points, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Daily Challenges</h2>
          <p className="text-muted-foreground mt-1">Complete farming tasks to earn points</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary">{totalPointsToday} pts</div>
          <div className="text-sm text-muted-foreground">earned today</div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {challenges.map((challenge) => (
          <Card
            key={challenge.id}
            className={`hover:shadow-lg transition-all duration-300 ${
              challenge.completed ? "ring-2 ring-green-500/50" : ""
            }`}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-xl ${challenge.bgColor}`}>
                  <challenge.icon className={`h-6 w-6 ${challenge.color}`} />
                </div>
                <Badge
                  variant={challenge.completed ? "default" : "secondary"}
                  className="font-semibold"
                >
                  +{challenge.points} pts
                </Badge>
              </div>
              <CardTitle className="text-lg">{challenge.title}</CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{challenge.description}</p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold text-foreground">
                    {challenge.progress}/{challenge.target}
                  </span>
                </div>
                <Progress 
                  value={(challenge.progress / challenge.target) * 100} 
                  className="h-2" 
                />
              </div>

              <div className="pt-2">
                {challenge.completed ? (
                  <Button disabled className="w-full" variant="outline">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Completed
                  </Button>
                ) : (
                  <Button 
                    onClick={() => completeChallenge(challenge.id)}
                    className="w-full"
                  >
                    <Trophy className="h-4 w-4 mr-2" />
                    Complete Challenge
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-primary/10 to-green-500/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Daily Reset</h3>
              <p className="text-sm text-muted-foreground">
                New challenges available every day at midnight. Complete all challenges for bonus rewards!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
