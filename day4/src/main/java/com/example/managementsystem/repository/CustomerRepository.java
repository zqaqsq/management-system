package com.example.managementsystem.repository;

import com.example.managementsystem.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    // 根据客户名称模糊查询
    List<Customer> findByCustomerNameContaining(String customerName);

    // 根据状态查询
    List<Customer> findByStatus(String status);
    
    // 综合筛选查询 - 支持客户名称、联系人、状态、电话筛选
    @Query("SELECT c FROM Customer c WHERE " +
           "(:customerName IS NULL OR c.customerName LIKE %:customerName%) AND " +
           "(:contactPerson IS NULL OR c.contactPerson LIKE %:contactPerson%) AND " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:phone IS NULL OR c.phone LIKE %:phone%)")
    Page<Customer> findCustomersWithFilters(
            @Param("customerName") String customerName,
            @Param("contactPerson") String contactPerson,
            @Param("status") String status,
            @Param("phone") String phone,
            Pageable pageable);
}
