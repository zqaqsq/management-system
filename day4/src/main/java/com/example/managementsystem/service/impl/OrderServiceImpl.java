package com.example.managementsystem.service.impl;

import com.example.managementsystem.entity.Order;
import com.example.managementsystem.repository.OrderRepository;
import com.example.managementsystem.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import javax.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;

    @Autowired
    public OrderServiceImpl(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Override
    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    @Override
    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    @Override
    public Order createOrder(Order order) {
        // 如果订单编号为空，自动生成
        if (order.getOrderNumber() == null || order.getOrderNumber().trim().isEmpty()) {
            String orderNumber = "ORD" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            order.setOrderNumber(orderNumber);
        }
        return orderRepository.save(order);
    }

    @Override
    public Order updateOrder(Long id, Order orderDetails) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + id));

        order.setOrderNumber(orderDetails.getOrderNumber());
        order.setCustomerId(orderDetails.getCustomerId());
        order.setCustomerName(orderDetails.getCustomerName());
        order.setOrderName(orderDetails.getOrderName());
        order.setDescription(orderDetails.getDescription());
        order.setAmount(orderDetails.getAmount());
        order.setOrderDate(orderDetails.getOrderDate());
        order.setDeliveryDate(orderDetails.getDeliveryDate());
        order.setStatus(orderDetails.getStatus());
        order.setPaymentStatus(orderDetails.getPaymentStatus());
        order.setPaymentMethod(orderDetails.getPaymentMethod());
        order.setRemarks(orderDetails.getRemarks());

        return orderRepository.save(order);
    }

    @Override
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new EntityNotFoundException("Order not found with id: " + id);
        }
        orderRepository.deleteById(id);
    }

    @Override
    public List<Order> searchOrdersByOrderNumber(String orderNumber) {
        return orderRepository.findByOrderNumberContaining(orderNumber);
    }

    @Override
    public List<Order> getOrdersByStatus(String status) {
        return orderRepository.findByStatus(status);
    }

    @Override
    public List<Order> getOrdersByCustomerId(Long customerId) {
        return orderRepository.findByCustomerId(customerId);
    }

    @Override
    public Page<Order> getOrdersWithFilters(String orderNumber, String orderName, String customerName, String status, String paymentStatus, Pageable pageable) {
        return orderRepository.findOrdersWithFilters(orderNumber, orderName, customerName, status, paymentStatus, pageable);
    }
}

