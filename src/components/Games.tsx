import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Gamepad2 } from "lucide-react";
import { CropMemoryGame } from "./CropMemoryGame";
import { FarmSimulator } from "./FarmSimulator";

export const Games = () => {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  if (activeGame === "memory") {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setActiveGame(null)}>
          ← Back to Games
        </Button>
        <CropMemoryGame />
      </div>
    );
  }

  if (activeGame === "simulator") {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setActiveGame(null)}>
          ← Back to Games
        </Button>
        <FarmSimulator />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Farming Games</h2>
        <p className="text-muted-foreground mt-1">Play games and earn points while learning!</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveGame("memory")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-blue-500" />
              Crop Memory Game
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Match pairs of crops to test your memory! Earn up to 100 points based on your performance.
            </p>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <span>🏆 Earn 20-100 points</span>
            </div>
            <Button className="w-full mt-4">
              <Gamepad2 className="h-4 w-4 mr-2" />
              Play Now
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveGame("simulator")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gamepad2 className="h-6 w-6 text-green-500" />
              Farm Simulator
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Manage your virtual farm for 10 days! Plant crops, manage water, and maximize profits.
            </p>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <span>🏆 Earn up to 500+ points</span>
            </div>
            <Button className="w-full mt-4">
              <Gamepad2 className="h-4 w-4 mr-2" />
              Start Farming
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};