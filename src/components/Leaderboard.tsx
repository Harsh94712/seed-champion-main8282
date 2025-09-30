import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";
import { getDocuments } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface LeaderboardUser {
  email: string;
  name: string;
  totalPoints: number;
  rank: number;
  isCurrentUser: boolean;
}

export const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const users = await getDocuments('users');
        
        const userScores = await Promise.all(
          users.map(async (userData: any) => {
            const userEmail = userData.email;
            
            const quizResults = await getDocuments('quiz_results');
            const userQuizPoints = quizResults
              .filter((result: any) => result.userId === userEmail)
              .reduce((sum: number, result: any) => sum + result.score, 0);
            
            const gameResults = await getDocuments('game_results');
            const userGamePoints = gameResults
              .filter((result: any) => result.userId === userEmail)
              .reduce((sum: number, result: any) => sum + result.score, 0);
            
            const challengeResults = await getDocuments('daily_challenges');
            const userChallengePoints = challengeResults
              .filter((result: any) => result.userId === userEmail)
              .reduce((sum: number, result: any) => sum + result.points, 0);
            
            const totalPoints = userQuizPoints + userGamePoints + userChallengePoints;
            
            return {
              email: userEmail,
              name: userData.name,
              totalPoints,
              rank: 0,
              isCurrentUser: user?.email === userEmail
            };
          })
        );
        
        const sortedUsers = userScores
          .sort((a, b) => b.totalPoints - a.totalPoints)
          .map((user, index) => ({ ...user, rank: index + 1 }));
        
        setLeaderboard(sortedUsers);
      } catch (error) {
        console.error('Error loading leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadLeaderboard();
  }, [user]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return { icon: Trophy, color: "text-yellow-500" };
      case 2: return { icon: Medal, color: "text-gray-400" };
      case 3: return { icon: Medal, color: "text-amber-700" };
      default: return { icon: Award, color: "text-primary" };
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Leaderboard</h2>
          <p className="text-muted-foreground mt-1">Loading rankings...</p>
        </div>
        <Card className="p-6">
          <p className="text-center text-muted-foreground">Loading leaderboard...</p>
        </Card>
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Leaderboard</h2>
          <p className="text-muted-foreground mt-1">No users found</p>
        </div>
        <Card className="p-6">
          <p className="text-center text-muted-foreground">No users have earned points yet. Be the first!</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Leaderboard</h2>
        <p className="text-muted-foreground mt-1">Top farmers in the community</p>
      </div>

      <div className="grid gap-4">
        {leaderboard.map((farmer) => {
          const rankInfo = getRankIcon(farmer.rank);
          const RankIcon = rankInfo.icon;
          
          return (
            <Card
              key={farmer.email}
              className={`hover:shadow-lg transition-all ${
                farmer.isCurrentUser ? "ring-2 ring-primary/50 bg-primary/5" : ""
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="h-14 w-14 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                        {farmer.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {farmer.rank <= 3 && (
                      <div className={`absolute -top-1 -right-1 p-1 bg-background rounded-full ${rankInfo.color}`}>
                        <RankIcon className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground">{farmer.name}</h3>
                      {farmer.isCurrentUser && (
                        <Badge variant="default" className="bg-primary/10 text-primary border-primary/30">
                          You
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{farmer.email}</p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end mb-1">
                      <span className="text-2xl font-bold text-foreground">#{farmer.rank}</span>
                    </div>
                    <div className="flex items-center gap-1 text-primary">
                      <Trophy className="h-4 w-4" />
                      <span className="font-semibold">{farmer.totalPoints.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
