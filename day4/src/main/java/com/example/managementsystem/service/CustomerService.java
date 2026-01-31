package com.example.managementsystem.service;

import com.example.managementsystem.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface CustomerService {
    // 获取所有客户（支持分页）
    Page<Customer> getAllCustomers(Pageable pageable);

    // 根据ID获取客户
    Optional<Customer> getCustomerById(Long id);

    // 创建客户
    Customer createCustomer(Customer customer);

    // 更新客户
    Customer updateCustomer(Long id, Customer customerDetails);

    // 删除客户
    void deleteCustomer(Long id);

    // 根据客户名称搜索
    List<Customer> searchCustomersByName(String name);

    // 根据状态获取客户
    List<Customer> getCustomersByStatus(String status);
    
    // 综合筛选客户
    Page<Customer> getCustomersWithFilters(String customerName, String contactPerson, String status, String phone, Pageable pageable);
}
