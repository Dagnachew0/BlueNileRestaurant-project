// Purpose: Lightweight in-memory service for demo/testing.
// Provides sample restaurants and a nearby-restaurant search using Haversine distance.
package edu.cscc;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

// RestaurantService: demo-only service that holds an in-memory list of Restaurant instances
// Exposes a findNearby method used by tests or demo pages to locate restaurants within a radius.

@Service
public class RestaurantService {

    // Haversine formula to compute distance between two lat/lon points in miles
    private static double distanceMiles(double lat1, double lon1, double lat2, double lon2) {
        final double R = 3958.8; // Earth radius in miles
        double latRad1 = Math.toRadians(lat1);
        double latRad2 = Math.toRadians(lat2);
        double deltaLat = Math.toRadians(lat2 - lat1);
        double deltaLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2)
                + Math.cos(latRad1) * Math.cos(latRad2)
                * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    // Sample restaurant list - in a real app you'd fetch from a DB
    private final List<Restaurant> restaurants;

    public RestaurantService() {
        restaurants = new ArrayList<>();
        // Use the addresses you placed into Home.html and Menu.html as the sample restaurants.
        // Coordinates below are approximate (small offsets from downtown Columbus) so the 20-mile
        // "find nearby" search will return them during testing. Replace these with real
        // geocoded lat/lon values later if you want exact locations.
        
        // Build a shared menu extracted from Menu.html — used as the same menu for both restaurants.
        List<String> menuFromHtml = new ArrayList<>(Arrays.asList(
                // Ethiopian
                "Doro-Wat",
                "Kitfo",
                "Tibs",
                "Misir Wot (V)",
                "Atkilt (V)",
                "Siga Wot",
                // Western / Italian
                "Italian Wraps (V)",
                "Italian Chicken",
                "Italian Panini",
                "Cabbage Rolls",
                "Greek Fries",
                "Margherita Pizza",
                "Ovcharaska Salad",
                "Greek Meatball",
                // Asian
                "Thai Drunken Noodles with Beef",
                "Easy Pad Thai",
                "Korean Pulled Pork Tacos",
                "Malai Kofta",
                "Pork and Bok Choy Udon Soup",
                "Gingered Short Ribs with Green Rice",
                // Desserts
                "Baked Apple Pancake",
                "Brownies",
                "Chocolate Scotcheroos",
                "Iced Apple Square",
                "Peanut Butter Bars",
                "Chocolate Yummies"
        ));
 
         // Address from Home.html (footer/contact)
         // Use the real restaurant name "Blue Nile Restaurant" for demo data
         // "123 Blue Nile Ave, Columbus, OH 43210"
         // Distinct restaurant: Ethiopian fine dining with tasting menu
        // Use a copy of the shared menu for each restaurant so they can be modified independently.
        restaurants.add(new Restaurant("Blue Nile Restaurant, 123 Blue Nile Ave, Columbus, OH 43210", 39.9612, -82.9988,
                new ArrayList<>(menuFromHtml)));
 
         // Addresses from Menu.html (footer)
         // "550 E Spring St, Columbus, OH 43215" — Casual cafe: sandwiches, salads and specialty coffee
        // Give this cafe the same menu as the Menu.html page per request
        restaurants.add(new Restaurant("Spring Street Cafe, 550 E Spring St, Columbus, OH 43215", 39.9512, -82.9888,
                new ArrayList<>(menuFromHtml)));
         // Neighborhood bistro: brunch, pastries and light plates
         // "111 S Grant Ave, Columbus, OH 43215"
         restaurants.add(new Restaurant("Grant Ave Bistro, 111 S Grant Ave, Columbus, OH 43215", 39.9412, -82.9788,
                 Arrays.asList("Eggs Benedict", "French Toast", "Seasonal Quiche", "Mimosa")));

         // Keep one far-away sample for testing the radius exclusion
         // Far-away example: steakhouse with wine list
         restaurants.add(new Restaurant("Far Away Steakhouse (example)", 40.8000, -82.5000,
                 Arrays.asList("Ribeye Steak", "Grilled Asparagus", "House Cabernet")));
    }

    // Returns restaurants within the given radius (miles) of the given lat/lon
    public List<Restaurant> findNearby(double latitude, double longitude, double radiusMiles) {
        return restaurants.stream()
                .filter(r -> distanceMiles(latitude, longitude, r.getLatitude(), r.getLongitude()) <= radiusMiles)
                .collect(Collectors.toList());
    }

    // Simple test harness - can be run from IDE
    public static void main(String[] args) {
        RestaurantService service = new RestaurantService();
        // Use a central point (for example, downtown Columbus, OH)
        double centerLat = 39.9612;
        double centerLon = -82.9988;
        double radius = 20.0; // miles

        List<Restaurant> nearby = service.findNearby(centerLat, centerLon, radius);
        System.out.println("Restaurants within " + radius + " miles of (" + centerLat + ", " + centerLon + "): ");
        for (Restaurant r : nearby) {
            double d = distanceMiles(centerLat, centerLon, r.getLatitude(), r.getLongitude());
            System.out.printf("- %s (%.2f miles)\n", r.getName(), d);
        }
    }
}