import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, RotateCcw } from "lucide-react";
import { addDocument } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

const crops = [
  { id: 1, name: "🌾", label: "Wheat" },
  { id: 2, name: "🌽", label: "Corn" },
  { id: 3, name: "🍅", label: "Tomato" },
  { id: 4, name: "🥕", label: "Carrot" },
  { id: 5, name: "🥔", label: "Potato" },
  { id: 6, name: "🌶️", label: "Pepper" },
  { id: 7, name: "🥬", label: "Lettuce" },
  { id: 8, name: "🧄", label: "Garlic" }
];

interface Card {
  id: number;
  cropId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export const CropMemoryGame = () => {
  const { user } = useAuth();
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [score, setScore] = useState(0);

  const initializeGame = () => {
    const selectedCrops = crops.slice(0, 6);
    const gameCards = [...selectedCrops, ...selectedCrops]
      .map((crop, index) => ({
        id: index,
        cropId: crop.id,
        isFlipped: false,
        isMatched: false
      }))
      .sort(() => Math.random() - 0.5);
    
    setCards(gameCards);
    setFlippedCards([]);
    setMatches(0);
    setMoves(0);
    setGameComplete(false);
    setScore(0);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length === 2 || cards[cardId].isFlipped || cards[cardId].isMatched) {
      return;
    }

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, isFlipped: true } : card
    ));

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      setTimeout(() => {
        const [first, second] = newFlippedCards;
        const firstCard = cards[first];
        const secondCard = cards[second];

        if (firstCard.cropId === secondCard.cropId) {
          setCards(prev => prev.map(card => 
            card.id === first || card.id === second 
              ? { ...card, isMatched: true }
              : card
          ));
          setMatches(prev => prev + 1);
          
          if (matches + 1 === 6) {
            const finalScore = Math.max(100 - moves * 5, 20);
            setScore(finalScore);
            setGameComplete(true);
            
            // Save game result
            if (user) {
              addDocument('game_results', {
                userId: user.email,
                game: 'crop_memory',
                score: finalScore,
                moves,
                completedAt: new Date()
              });
            }
          }
        } else {
          setCards(prev => prev.map(card => 
            card.id === first || card.id === second 
              ? { ...card, isFlipped: false }
              : card
          ));
        }
        setFlippedCards([]);
      }, 1000);
    }
  };

  const getCropById = (id: number) => crops.find(crop => crop.id === id);

  if (gameComplete) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Game Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="text-4xl font-bold text-primary">{score} Points</div>
          <p className="text-muted-foreground">
            Completed in {moves} moves!
          </p>
          <Button onClick={initializeGame} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Play Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>🌾 Crop Memory Game</CardTitle>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Moves: {moves}</span>
          <span>Matches: {matches}/6</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4 mb-4">
          {cards.map((card) => {
            const crop = getCropById(card.cropId);
            return (
              <Button
                key={card.id}
                variant="outline"
                className={`h-20 text-3xl ${
                  card.isMatched 
                    ? "bg-green-100 border-green-500" 
                    : card.isFlipped 
                    ? "bg-blue-100" 
                    : "bg-gray-100"
                }`}
                onClick={() => handleCardClick(card.id)}
                disabled={card.isMatched}
              >
                {card.isFlipped || card.isMatched ? crop?.name : "🌱"}
              </Button>
            );
          })}
        </div>
        <div className="text-center text-sm text-muted-foreground">
          Match pairs of crops to earn points! Fewer moves = higher score.
        </div>
      </CardContent>
    </Card>
  );
};