package com.example.managementsystem.service;

import com.example.managementsystem.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface OrderService {
    // 获取所有订单（支持分页）
    Page<Order> getAllOrders(Pageable pageable);

    // 根据ID获取订单
    Optional<Order> getOrderById(Long id);

    // 创建订单
    Order createOrder(Order order);

    // 更新订单
    Order updateOrder(Long id, Order orderDetails);

    // 删除订单
    void deleteOrder(Long id);

    // 根据订单编号搜索
    List<Order> searchOrdersByOrderNumber(String orderNumber);

    // 根据状态获取订单
    List<Order> getOrdersByStatus(String status);

    // 根据客户ID获取订单
    List<Order> getOrdersByCustomerId(Long customerId);

    // 综合筛选订单
    Page<Order> getOrdersWithFilters(String orderNumber, String orderName, String customerName, String status, String paymentStatus, Pageable pageable);
}

