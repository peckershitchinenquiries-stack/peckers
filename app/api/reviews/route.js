import { NextResponse } from "next/server";
import { getClientIp, rateLimit } from "../../lib/server/request-guard";

// Reuse Google's answer for 10 minutes, so visitors (or bots) can't run up the
// bill. Kept short because Google's terms limit how long reviews may be stored.
const REVIEWS_CACHE_SECONDS = 600;

export async function GET(request) {
  const retryAfter = rateLimit(`reviews:${getClientIp(request)}`, {
    limit: 30,
    windowMs: 60 * 1000,
  });
  if (retryAfter) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const placeIds = [
    "ChIJVVweuNo1dkgRi-IfLyhtgyU", // Hitchin Peckers
    "ChIJxVydIDgvdkgR3vKTXPIOuYo", // Stevenage Peckers
  ];

  if (!apiKey) {
    console.error("GOOGLE_MAPS_API_KEY is not set");
    return NextResponse.json({ error: "Reviews are unavailable" }, { status: 500 });
  }

  try {
    const fetchReviews = async (placeId) => {
      // Places API (New) endpoint
      const url = `https://places.googleapis.com/v1/places/${placeId}`;
      const response = await fetch(url, {
        // Sent as headers so the key never ends up in a logged URL.
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "reviews,rating,userRatingCount,displayName",
        },
        next: { revalidate: REVIEWS_CACHE_SECONDS },
        signal: AbortSignal.timeout(10_000),
      });
      const data = await response.json();

      if (data.error) {
        console.error(
          `Google Places API error for ${placeId}: ${data.error.status} — ${data.error.message}`,
        );
      }

      const reviews = data.reviews || [];
      const locationName = data.displayName?.text || "";

      return reviews.map((review) => ({
        ...review,
        locationName,
        placeId,
      }));
    };

    const results = await Promise.all(placeIds.map(fetchReviews));

    // Combine reviews from all locations
    let allReviews = [];
    let totalRating = 0;
    let totalUserRatingCount = 0;

    results.forEach((resultReviews) => {
      allReviews = [...allReviews, ...resultReviews];
      // Note: we'd need another field to get total ratings across locations if needed, 
      // but for simplicity we'll just use the reviews we have.
    });

    // Map to the format expected by the frontend
    const mappedReviews = allReviews.map((review, index) => ({
      _id: `google-${index}-${review.name?.split('/').pop()}`,
      author_name: review.authorAttribution?.displayName || "Anonymous",
      text: review.text?.text || review.originalText?.text || "",
      relative_time_description: review.relativePublishTimeDescription,
      rating: review.rating,
      profile_photo_url: review.authorAttribution?.photoUri,
      locationName: review.locationName,
      placeId: review.placeId,
      time: review.publishTime ? new Date(review.publishTime).getTime() / 1000 : 0,
    }));

    // Sort reviews by time (newest first)
    mappedReviews.sort((a, b) => b.time - a.time);

    return NextResponse.json({
      reviews: mappedReviews,
      averageRating: 0, // Simplified for now
      totalRatings: mappedReviews.length,
    });
  } catch (error) {
    console.error("Error fetching Google Reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}
