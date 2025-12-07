// Purpose: Simple domain model representing a restaurant used by the Blue Nile app.
// Provides basic fields (name, coordinates, menu) and a demo reservation helper.
package edu.cscc;

import java.util.ArrayList;
import java.util.List;

// Restaurant: lightweight POJO used by the demo application to represent a venue.
// Keep this simple: used for sample data, display, and demo reservation responses.
public class Restaurant {

    // --- Data fields ---
    // name: user-facing label; latitude/longitude: decimal degrees; menuItems: small in-memory list for demo
    private List<String> menuItems;

    // Added fields for name and location
    private String name;
    private double latitude;   // degrees
    private double longitude;  // degrees

    // --- Constructors ---
    // Default constructor: creates a generic demo restaurant with a small sample menu
    public Restaurant() {
        // Use the real restaurant name for demo data
        this.name = "Blue Nile Restaurant";
        this.latitude = 0.0;
        this.longitude = 0.0;
        this.menuItems = new ArrayList<>();
        this.menuItems.add("Grilled Chicken");
        this.menuItems.add("Vegan Pasta");
        this.menuItems.add("Chocolate Cake");
        // Add more menu items as necessary
    }

    // Constructor: initialize a named restaurant with coordinates
    public Restaurant(String name, double latitude, double longitude) {
        this.name = name;
        this.latitude = latitude;
        this.longitude = longitude;
        this.menuItems = new ArrayList<>();
    }

    // Convenience constructor with menu: accepts a prebuilt menu list (defensive copy)
    public Restaurant(String name, double latitude, double longitude, List<String> menu) {
        this.name = name;
        this.latitude = latitude;
        this.longitude = longitude;
        this.menuItems = new ArrayList<>();
        if (menu != null) {
            this.menuItems.addAll(menu);
        }
    }

    // --- Demo helpers / business logic ---
    // makeReservation: returns a human-friendly confirmation string (demo-only; no persistence)
    public String makeReservation(String customerName, String dateTime) {
        // In a real application, save this info to a database
        return "Reservation confirmed for " + customerName + " at " + dateTime + " (Restaurant: " + this.name + ")";
    }

    // getMenu: return the in-memory menu list (used by UI or service layer)
    public List<String> getMenu() {
        return this.menuItems;
    }

    // Add a bean-standard getter so JSON serializers produce `menuItems` (client expects this name)
    public List<String> getMenuItems() {
        return this.menuItems;
    }

    // --- Simple accessors ---
    public String getName() {
        return name;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    // toString: compact debug representation used in logs/tests
    @Override
    public String toString() {
        return "Restaurant{name='" + name + "', latitude=" + latitude + ", longitude=" + longitude + "}";
    }
}