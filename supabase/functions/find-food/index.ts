import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query, lat, lng } = await req.json();
    const radius = 3000; // in meters (~2 miles)

    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY is not configured');
    }
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log(`Searching for "${query}" near ${lat}, ${lng}`);

    // Step 1: Search nearby restaurants
    const placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?keyword=${encodeURIComponent(
      query
    )}&location=${lat},${lng}&radius=${radius}&type=restaurant&key=${GOOGLE_API_KEY}`;

    const placesResponse = await fetch(placesUrl);
    const placesData = await placesResponse.json();

    if (!placesData.results || placesData.results.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No restaurants found nearby' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = placesData.results.slice(0, 5); // top 5 for AI analysis
    console.log(`Found ${results.length} restaurants`);

    // Step 2: Get details for each restaurant
    const detailedResults = await Promise.all(
      results.map(async (place: any) => {
        const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,rating,reviews,formatted_address,geometry,types,url&key=${GOOGLE_API_KEY}`;
        const detRes = await fetch(detailsUrl);
        const detData = await detRes.json();

        const reviews = detData.result?.reviews?.slice(0, 5).map((r: any) => r.text) || [];

        // Simple dish detection from menu/keywords
        const dishInMenu =
          place.name.toLowerCase().includes(query.toLowerCase()) ||
          (detData.result?.types || []).some((t: string) =>
            ['south_indian', 'breakfast', 'indian_restaurant'].includes(t)
          );

        return {
          name: place.name,
          address: place.vicinity || detData.result?.formatted_address,
          rating: place.rating || 0,
          distance: getDistance(lat, lng, place.geometry.location.lat, place.geometry.location.lng),
          dishInMenu,
          reviews,
        };
      })
    );

    console.log('Got detailed info for restaurants, now analyzing with AI...');

    // Step 3: AI reasoning using Lovable AI
    const llmResponse = await analyzeWithLLM(query, detailedResults, LOVABLE_API_KEY);

    return new Response(JSON.stringify(llmResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in find-food function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper: Distance Calculation
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// AI Reasoning Function using Lovable AI
async function analyzeWithLLM(dish: string, restaurantData: any[], apiKey: string) {
  const prompt = `
You are a food expert helping a user find the best ${dish} nearby.

For each restaurant below, reviews may or may not mention the dish.

If reviews mention ${dish}, focus on sentiment around it.
If not, use general reviews and menu presence to estimate quality.

Rank the top 3 and justify your reasoning.

Restaurants:
${JSON.stringify(restaurantData, null, 2)}

Return ONLY valid JSON in this exact format (no markdown, no extra text):
[
  { "name": "Restaurant Name", "reason": "Why this is a good choice", "confidence": "high", "distance": 1.2, "rating": 4.5 }
]
  `;

  const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-flash',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Lovable AI error:', response.status, errorText);
    throw new Error(`Lovable AI error: ${response.status}`);
  }

  const json = await response.json();
  const content = json.choices[0].message.content;
  
  // Clean up markdown code blocks if present
  const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  
  try {
    return JSON.parse(cleanedContent);
  } catch (e) {
    console.error('Failed to parse AI response:', cleanedContent);
    throw new Error('Failed to parse AI response');
  }
}
