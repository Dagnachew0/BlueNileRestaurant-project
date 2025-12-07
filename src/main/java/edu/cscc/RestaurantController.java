package edu.cscc;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonProperty;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")  // allow calls from your HTML pages
public class RestaurantController {

    private final RestaurantService restaurantService;
    private final OrderService orderService;
    private final ReservationService reservationService;

    public RestaurantController(RestaurantService restaurantService, OrderService orderService, ReservationService reservationService) {
        this.restaurantService = restaurantService;
        this.orderService = orderService;
        this.reservationService = reservationService;
    }

    // -------- Nearby restaurants --------
    @GetMapping("/restaurants/nearby")
    public List<Restaurant> getNearby(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "20") double radiusMiles) {
        return restaurantService.findNearby(lat, lng, radiusMiles);
    }

    // Add POST handler so clients (e.g. Postman) can POST JSON to the same path
    public static class NearbyRequest {
        public Double lat;
        public Double lng;
        @JsonProperty("radiusMiles")
        public Double radiusMiles;
    }

    @PostMapping("/restaurants/nearby")
    public List<Restaurant> postNearby(@RequestBody NearbyRequest req) {
        if (req == null || req.lat == null || req.lng == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "lat and lng are required in the request body");
        }
        double radius = req.radiusMiles != null ? req.radiusMiles : 20.0;
        return restaurantService.findNearby(req.lat, req.lng, radius);
    }

    // -------- Reservations --------
    public static class ReservationRequest {
        public String name;
        public String contact;
        public String date;
        public String time;
        @JsonProperty("party")
        public int partySize;
    }

    public static class ReservationResponse {
        public String message;
        public ReservationResponse(String message) {
            this.message = message;
        }
    }

    @PostMapping("/reservations")
    public ReservationResponse makeReservation(@RequestBody ReservationRequest req) {
        if (req == null || req.name == null || req.name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "name is required");
        }
        Reservation r = new Reservation(req.name, req.contact, req.date, req.time, req.partySize);
        Reservation saved = reservationService.addReservation(r);

        String dateTime = (req.date == null ? "" : req.date) + " " + (req.time == null ? "" : req.time);
        String confirmation = new Restaurant().makeReservation(req.name, dateTime);
        String full = "id=" + saved.getId() + " | " + confirmation
                + " | Party size: " + req.partySize
                + " | Contact: " + req.contact;
        System.out.println("Reservation received: " + full);
        return new ReservationResponse(full);
    }

    @GetMapping("/reservations")
    public List<Reservation> listReservations() {
        return reservationService.listReservations();
    }

    @GetMapping("/reservations/{id}")
    public Reservation getReservation(@PathVariable long id) {
        Reservation r = reservationService.findById(id);
        if (r == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found");
        return r;
    }

    // -------- Orders (new) --------
    public static class OrderRequest {
        public String restaurantName;
        public List<String> items;
        public String customerName;
        public String contact;
    }

    public static class OrderResponse {
        public int id;
        public String status;
        public OrderResponse(int id, String status) {
            this.id = id;
            this.status = status;
        }
    }

    @PostMapping("/orders")
    public OrderResponse placeOrder(@RequestBody OrderRequest req) {
        if (req == null || req.restaurantName == null || req.items == null || req.items.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "restaurantName and non-empty items are required");
        }
        Order o = new Order(req.restaurantName, req.items, req.customerName, req.contact);
        Order stored = orderService.addOrder(o);
        System.out.println("Order placed: " + stored);
        return new OrderResponse(stored.getId(), stored.getStatus());
    }

    @GetMapping("/orders")
    public List<Order> listOrders() {
        return orderService.listOrders();
    }

    @GetMapping("/orders/{id}")
    public Order getOrder(@PathVariable int id) {
        Order o = orderService.findById(id);
        if (o == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        return o;
    }

    // -------- Contact messages --------
    public static class ContactRequest {
        public String name;
        public String email;
        public String message;
    }

    public static class ContactResponse {
        public String status;
        public ContactResponse(String status) {
            this.status = status;
        }
    }

    @PostMapping("/contact")
    public ContactResponse contact(@RequestBody ContactRequest req) {
        System.out.println("Contact from " + req.name + " (" + req.email + "): " + req.message);
        return new ContactResponse("ok");
    }
}