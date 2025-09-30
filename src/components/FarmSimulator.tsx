import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Droplets, Sun, Sprout, Coins, RotateCcw } from "lucide-react";
import { addDocument } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface Farm {
  water: number;
  sunlight: number;
  crops: number;
  money: number;
  day: number;
  gameOver: boolean;
  score: number;
}

export const FarmSimulator = () => {
  const { user } = useAuth();
  const [farm, setFarm] = useState<Farm>({
    water: 50,
    sunlight: 70,
    crops: 0,
    money: 100,
    day: 1,
    gameOver: false,
    score: 0
  });

  const [message, setMessage] = useState("Welcome to your farm! Plant crops and manage resources.");

  const plantCrop = () => {
    if (farm.money >= 20 && farm.water >= 10) {
      setFarm(prev => ({
        ...prev,
        crops: prev.crops + 1,
        money: prev.money - 20,
        water: prev.water - 10
      }));
      setMessage("🌱 Crop planted! Water and sunlight needed to grow.");
    } else {
      setMessage("❌ Not enough money or water to plant crops!");
    }
  };

  const waterCrops = () => {
    if (farm.money >= 10 && farm.crops > 0) {
      setFarm(prev => ({
        ...prev,
        water: Math.min(prev.water + 20, 100),
        money: prev.money - 10
      }));
      setMessage("💧 Crops watered! They're growing better now.");
    } else {
      setMessage("❌ No money for water or no crops to water!");
    }
  };

  const harvestCrops = () => {
    if (farm.crops > 0 && farm.water >= 30 && farm.sunlight >= 40) {
      const earnings = farm.crops * 50;
      setFarm(prev => ({
        ...prev,
        money: prev.money + earnings,
        crops: 0,
        score: prev.score + earnings
      }));
      setMessage(`🌾 Harvested crops! Earned ₹${earnings}`);
    } else {
      setMessage("❌ Crops need more water and sunlight to harvest!");
    }
  };

  const nextDay = () => {
    const newSunlight = Math.max(20, Math.min(100, farm.sunlight + Math.random() * 40 - 20));
    const waterLoss = Math.random() * 15 + 5;
    
    setFarm(prev => {
      const newWater = Math.max(0, prev.water - waterLoss);
      const newDay = prev.day + 1;
      
      // Game over conditions
      if (newDay > 10) {
        const finalScore = prev.score + prev.money;
        
        // Save game result
        if (user) {
          addDocument('game_results', {
            userId: user.email,
            game: 'farm_simulator',
            score: finalScore,
            days: newDay - 1,
            completedAt: new Date()
          });
        }
        
        return {
          ...prev,
          day: newDay,
          water: newWater,
          sunlight: newSunlight,
          gameOver: true,
          score: finalScore
        };
      }
      
      return {
        ...prev,
        day: newDay,
        water: newWater,
        sunlight: newSunlight
      };
    });
    
    setMessage(`🌅 Day ${farm.day + 1} begins! Weather conditions changed.`);
  };

  const resetGame = () => {
    setFarm({
      water: 50,
      sunlight: 70,
      crops: 0,
      money: 100,
      day: 1,
      gameOver: false,
      score: 0
    });
    setMessage("Welcome to your farm! Plant crops and manage resources.");
  };

  if (farm.gameOver) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Coins className="h-6 w-6 text-yellow-500" />
            Farm Season Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-4xl font-bold text-primary">{farm.score} Points</div>
          <p className="text-muted-foreground">
            You managed your farm for 10 days!
          </p>
          <Button onClick={resetGame} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Start New Season
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>🚜 Farm Management Simulator</CardTitle>
        <div className="text-sm text-muted-foreground">
          Day {farm.day}/10 | Score: {farm.score} points
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Droplets className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold">{farm.water}%</div>
              <div className="text-sm text-muted-foreground">Water</div>
              <Progress value={farm.water} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Sun className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <div className="text-2xl font-bold">{farm.sunlight}%</div>
              <div className="text-sm text-muted-foreground">Sunlight</div>
              <Progress value={farm.sunlight} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Sprout className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold">{farm.crops}</div>
              <div className="text-sm text-muted-foreground">Crops</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Coins className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
              <div className="text-2xl font-bold">₹{farm.money}</div>
              <div className="text-sm text-muted-foreground">Money</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-blue-50">
          <CardContent className="p-4">
            <p className="text-center text-sm">{message}</p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button onClick={plantCrop} className="h-16 flex-col">
            <Sprout className="h-6 w-6 mb-1" />
            Plant Crop
            <span className="text-xs">₹20</span>
          </Button>

          <Button onClick={waterCrops} variant="outline" className="h-16 flex-col">
            <Droplets className="h-6 w-6 mb-1" />
            Water Crops
            <span className="text-xs">₹10</span>
          </Button>

          <Button onClick={harvestCrops} variant="secondary" className="h-16 flex-col">
            <Coins className="h-6 w-6 mb-1" />
            Harvest
            <span className="text-xs">₹50 each</span>
          </Button>

          <Button onClick={nextDay} variant="default" className="h-16 flex-col">
            <Sun className="h-6 w-6 mb-1" />
            Next Day
          </Button>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Manage water, plant crops, and harvest for maximum profit over 10 days!
        </div>
      </CardContent>
    </Card>
  );
};