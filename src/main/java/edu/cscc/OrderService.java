// filepath: c:\Users\dagna\eclipse-workspace\BlueNile\src\main\java\edu\cscc\OrderService.java
package edu.cscc;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Order addOrder(Order o) {
        return orderRepository.save(o);
    }

    public List<Order> listOrders() {
        return orderRepository.findAll();
    }

    public Order findById(int id) {
        Optional<Order> opt = orderRepository.findById(id);
        return opt.orElse(null);
    }
}