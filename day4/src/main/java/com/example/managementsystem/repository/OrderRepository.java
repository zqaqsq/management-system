package com.example.managementsystem.repository;

import com.example.managementsystem.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // 根据订单编号查询
    Optional<Order> findByOrderNumber(String orderNumber);

    // 根据订单编号模糊查询
    List<Order> findByOrderNumberContaining(String orderNumber);

    // 根据客户ID查询
    List<Order> findByCustomerId(Long customerId);

    // 根据状态查询
    List<Order> findByStatus(String status);

    // 根据支付状态查询
    List<Order> findByPaymentStatus(String paymentStatus);

    // 综合筛选查询 - 支持订单编号、订单名称、客户名称、状态、支付状态筛选
    @Query("SELECT o FROM Order o WHERE " +
           "(:orderNumber IS NULL OR o.orderNumber LIKE %:orderNumber%) AND " +
           "(:orderName IS NULL OR o.orderName LIKE %:orderName%) AND " +
           "(:customerName IS NULL OR o.customerName LIKE %:customerName%) AND " +
           "(:status IS NULL OR o.status = :status) AND " +
           "(:paymentStatus IS NULL OR o.paymentStatus = :paymentStatus)")
    Page<Order> findOrdersWithFilters(
            @Param("orderNumber") String orderNumber,
            @Param("orderName") String orderName,
            @Param("customerName") String customerName,
            @Param("status") String status,
            @Param("paymentStatus") String paymentStatus,
            Pageable pageable);
}

