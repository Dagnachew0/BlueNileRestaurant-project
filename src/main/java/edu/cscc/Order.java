// filepath: c:\Users\dagna\eclipse-workspace\BlueNile\src\main\java\edu\cscc\Order.java
package edu.cscc;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String restaurantName;

    @ElementCollection
    @CollectionTable(name = "order_items", joinColumns = @JoinColumn(name = "order_id"))
    @Column(name = "item")
    private List<String> items = new ArrayList<>();

    private String customerName;
    private String contact;
    private String status; // e.g. "placed", "preparing", "completed"

    public Order() {
    }

    public Order(String restaurantName, List<String> items, String customerName, String contact) {
        this.restaurantName = restaurantName;
        if (items != null) this.items.addAll(items);
        this.customerName = customerName;
        this.contact = contact;
        this.status = "placed";
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getRestaurantName() {
        return restaurantName;
    }

    public void setRestaurantName(String restaurantName) {
        this.restaurantName = restaurantName;
    }

    public List<String> getItems() {
        return items;
    }

    public void setItems(List<String> items) {
        this.items = items;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    @Override
    public String toString() {
        return "Order{id=" + id + ", restaurant='" + restaurantName + "', items=" + items + ", customer='" + customerName + "', contact='" + contact + "', status='" + status + "'}";
    }
}