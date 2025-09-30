import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Trophy, Award, Target, Calendar, TrendingUp } from "lucide-react";
import { getUserDocuments } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface UserStats {
  totalPoints: number;
  level: number;
  badges: string[];
  challengesCompleted: number;
  quizzesCompleted: number;
  rank: number;
}

export const Profile = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats>({
    totalPoints: 0,
    level: 1,
    badges: [],
    challengesCompleted: 0,
    quizzesCompleted: 0,
    rank: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserStats = async () => {
      if (!user) return;
      
      try {
        // Get quiz results
        const quizResults = await getUserDocuments('quiz_results', user.email);
        const totalQuizPoints = quizResults.reduce((sum: number, result: any) => sum + result.score, 0);
        
        // Get challenge results
        const challengeResults = await getUserDocuments('challenge_results', user.email);
        const totalChallengePoints = challengeResults.reduce((sum: number, result: any) => sum + result.points, 0);
        
        // Get game results
        const gameResults = await getUserDocuments('game_results', user.email);
        const totalGamePoints = gameResults.reduce((sum: number, result: any) => sum + result.score, 0);
        
        // Get daily challenge results
        const dailyChallengeResults = await getUserDocuments('daily_challenges', user.email);
        const totalChallengePoints = dailyChallengeResults.reduce((sum: number, result: any) => sum + result.points, 0);
        
        const totalPoints = totalQuizPoints + totalChallengePoints + totalGamePoints + totalChallengePoints;
        const level = Math.floor(totalPoints / 1000) + 1;
        
        // Calculate badges based on achievements
        const badges = [];
        if (quizResults.length >= 5) badges.push("Quiz Master");
        if (challengeResults.length >= 3) badges.push("Challenge Champion");
        if (totalPoints >= 500) badges.push("Farming Expert");
        if (level >= 5) badges.push("Sustainable Farmer");
        
        setStats({
          totalPoints,
          level,
          badges,
          challengesCompleted: challengeResults.length,
          quizzesCompleted: quizResults.length,
          rank: Math.floor(Math.random() * 50) + 1 // Mock rank
        });
      } catch (error) {
        console.error('Error loading user stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserStats();
  }, [user]);

  if (loading) {
    return <div className="text-center">Loading profile...</div>;
  }

  const nextLevelPoints = stats.level * 1000;
  const currentLevelProgress = (stats.totalPoints % 1000) / 10;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                {user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{user?.name || 'User'}</CardTitle>
              <p className="text-muted-foreground">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  Level {stats.level}
                </Badge>
                <Badge variant="outline">
                  Rank #{stats.rank}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold">{stats.totalPoints}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Challenges</p>
                <p className="text-2xl font-bold">{stats.challengesCompleted}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quizzes</p>
                <p className="text-2xl font-bold">{stats.quizzesCompleted}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <Award className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Badges</p>
                <p className="text-2xl font-bold">{stats.badges.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Level {stats.level}</span>
              <span>{stats.totalPoints % 1000}/1000 points</span>
            </div>
            <Progress value={currentLevelProgress} className="h-3" />
            <p className="text-sm text-muted-foreground">
              {1000 - (stats.totalPoints % 1000)} points until Level {stats.level + 1}
            </p>
          </div>
        </CardContent>
      </Card>

      {stats.badges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Badges Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats.badges.map((badge, index) => (
                <Badge key={index} variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <Award className="h-3 w-3 mr-1" />
                  {badge}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};