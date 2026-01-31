package com.example.managementsystem.service.impl;

import com.example.managementsystem.entity.Customer;
import com.example.managementsystem.repository.CustomerRepository;
import com.example.managementsystem.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import javax.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;

@Service
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;

    @Autowired
    public CustomerServiceImpl(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    public Page<Customer> getAllCustomers(Pageable pageable) {
        return customerRepository.findAll(pageable);
    }

    @Override
    public Optional<Customer> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }

    @Override
    public Customer createCustomer(Customer customer) {
        return customerRepository.save(customer);
    }

    @Override
    public Customer updateCustomer(Long id, Customer customerDetails) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found with id: " + id));

        customer.setCustomerName(customerDetails.getCustomerName());
        customer.setContactPerson(customerDetails.getContactPerson());
        customer.setPhone(customerDetails.getPhone());
        customer.setEmail(customerDetails.getEmail());
        customer.setAddress(customerDetails.getAddress());
        customer.setStatus(customerDetails.getStatus());

        return customerRepository.save(customer);
    }

    @Override
    public void deleteCustomer(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new EntityNotFoundException("Customer not found with id: " + id);
        }
        customerRepository.deleteById(id);
    }

    @Override
    public List<Customer> searchCustomersByName(String name) {
        return customerRepository.findByCustomerNameContaining(name);
    }

    @Override
    public List<Customer> getCustomersByStatus(String status) {
        return customerRepository.findByStatus(status);
    }
    
    @Override
    public Page<Customer> getCustomersWithFilters(String customerName, String contactPerson, String status, String phone, Pageable pageable) {
        return customerRepository.findCustomersWithFilters(customerName, contactPerson, status, phone, pageable);
    }
}

