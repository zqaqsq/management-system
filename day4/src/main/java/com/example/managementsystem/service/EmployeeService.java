package com.example.managementsystem.service;

import com.example.managementsystem.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface EmployeeService {
    // 获取所有员工（支持分页）
    Page<Employee> getAllEmployees(Pageable pageable);

    // 根据ID获取员工
    Optional<Employee> getEmployeeById(Long id);

    // 创建员工
    Employee createEmployee(Employee employee);

    // 更新员工
    Employee updateEmployee(Long id, Employee employeeDetails);

    // 删除员工
    void deleteEmployee(Long id);

    // 根据部门ID获取员工
    List<Employee> getEmployeesByDepartmentId(Long departmentId);

    // 根据姓名搜索员工
    List<Employee> searchEmployeesByName(String name);
    
    // 综合筛选员工
    Page<Employee> getEmployeesWithFilters(String name, Long departmentId, String status, String gender, Pageable pageable);
}
