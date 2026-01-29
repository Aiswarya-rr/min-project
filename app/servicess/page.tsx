
"use client";
import { useState } from 'react';
import { Search, AlertCircle, CheckCircle, Flame, TrendingUp, Loader2 } from 'lucide-react';
import { Header } from '@/components/Header';

interface NutritionData {
  food_name: string;
  calories_per_100g: string;
  nutrients: {
    protein: string;
    carbohydrates: string;
    fats: string;
  };
  health_benefits: string[];
  potential_side_effects: string[];
  recommended_consumption: string;
}

export default function FoodNutritionPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const systemPrompt = `You are a nutrition expert AI. When a food name is provided, return nutritional information strictly in JSON format with the following structure:

{
food_name: string,
calories_per_100g: string,
nutrients: {
protein: string,
carbohydrates: string,
fats: string
},
health_benefits: string[],
potential_side_effects: string[],
recommended_consumption: string
}

Rules:

Return only valid JSON.

No extra explanation.

If food is unknown, return { error: 'Food item not found' }.`;

  const fetchNutritionData = async (foodName: string) => {
    setLoading(true);
    setError(null);
    setNutritionData(null);

    if (!process.env.NEXT_PUBLIC_OPENROUTER_API_KEY) {
      setError('OpenRouter API key not configured. Please set NEXT_PUBLIC_OPENROUTER_API_KEY in your environment variables.');
      setLoading(false);
      setSearched(true);
      return;
    }

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: foodName },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      // Try to parse the JSON response
      const parsedData = JSON.parse(aiResponse);

      if (parsedData.error) {
        setError(parsedData.error);
      } else {
        setNutritionData(parsedData);
      }
    } catch (err: any) {
      console.error('Error fetching nutrition data:', err);
      setError(err.message || 'Failed to fetch nutrition data. Please try again.');
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const handleSearch = () => {
    const query = searchQuery.trim();
    if (query) {
      fetchNutritionData(query);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const popularFoods = ['banana', 'apple', 'spinach', 'salmon', 'rice', 'broccoli'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]">
      <Header />

      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#14b8a6]/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#fbbf24]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <main className="container mx-auto px-6 pt-32 pb-20 relative z-10">
        {/* Page Title */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-4">Food Nutrition Services</h1>
          <p className="text-white/60 text-lg">
            Learn about the food you eat - benefits, side effects, and nutrition facts
          </p>
        </div>

        {/* Search Section */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search for a food (e.g., banana, apple, spinach, salmon, rice, broccoli)..."
              className="w-full px-6 py-5 pr-16 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-[#14b8a6] transition-colors text-lg"
              disabled={loading}
            />
            <button
              onClick={handleSearch}
              disabled={loading || !searchQuery.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-[#0a2828] hover:shadow-lg hover:shadow-amber-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
            </button>
          </div>
          <p className="text-white/40 text-sm mt-3 text-center">
            Powered by AI - Get accurate nutrition information
          </p>
        </div>

        {/* Results Section */}
        {searched && (
          <div className="max-w-5xl mx-auto">
            {loading ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#14b8a6]/20 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-[#14b8a6] animate-spin" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Analyzing nutrition...</h3>
                <p className="text-white/60">Please wait while we fetch the latest information.</p>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <Search className="w-12 h-12 text-white/40" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Food not found</h3>
                <p className="text-white/60 mb-6">
                  {error}
                </p>
                <p className="text-white/40">
                  Try searching for common foods or check the spelling.
                </p>
              </div>
            ) : nutritionData ? (
              <div className="space-y-6">
                {/* Food Header */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 text-center">
                  <h2 className="text-4xl font-bold text-white mb-4">{nutritionData.food_name}</h2>
                  <div className="flex items-center justify-center space-x-2 text-[#fbbf24]">
                    <Flame className="w-6 h-6" />
                    <span className="text-3xl font-bold">{nutritionData.calories_per_100g}</span>
                    <span className="text-xl">calories per 100g</span>
                  </div>
                </div>

                {/* Nutrition Facts */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
                    <p className="text-white/60 text-sm mb-2">Protein</p>
                    <p className="text-2xl font-bold text-[#14b8a6]">{nutritionData.nutrients.protein}</p>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
                    <p className="text-white/60 text-sm mb-2">Carbohydrates</p>
                    <p className="text-2xl font-bold text-[#14b8a6]">{nutritionData.nutrients.carbohydrates}</p>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
                    <p className="text-white/60 text-sm mb-2">Fats</p>
                    <p className="text-2xl font-bold text-[#14b8a6]">{nutritionData.nutrients.fats}</p>
                  </div>
                </div>

                {/* Benefits */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Health Benefits</h3>
                  </div>
                  <ul className="space-y-3">
                    {nutritionData.health_benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-white/80">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Side Effects */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-amber-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Potential Side Effects</h3>
                  </div>
                  <ul className="space-y-3">
                    {nutritionData.potential_side_effects.map((effect, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                        <span className="text-white/80">{effect}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Consumption Recommendation */}
                <div className="bg-gradient-to-r from-[#14b8a6]/10 to-[#0d9488]/10 backdrop-blur-sm border border-[#14b8a6]/30 rounded-2xl p-8">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#14b8a6]/20 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-[#14b8a6]" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Recommended Consumption</h3>
                  </div>
                  <p className="text-white/90 text-lg leading-relaxed">{nutritionData.recommended_consumption}</p>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Initial State - Popular Foods */}
        {!searched && (
          <div className="max-w-5xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">Popular Foods</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {popularFoods.map((food) => (
                <button
                  key={food}
                  onClick={() => {
                    setSearchQuery(food);
                    fetchNutritionData(food);
                  }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 hover:border-[#14b8a6] transition-all group"
                >
                  <div className="text-4xl mb-3">
                    {food === 'banana' && '🍌'}
                    {food === 'apple' && '🍎'}
                    {food === 'spinach' && '🥬'}
                    {food === 'salmon' && '🐟'}
                    {food === 'rice' && '🍚'}
                    {food === 'broccoli' && '🥦'}
                  </div>
                  <p className="text-white font-medium capitalize group-hover:text-[#14b8a6] transition-colors">
                    {food}
                  </p>
                  <p className="text-white/40 text-sm mt-1">Tap to analyze</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
