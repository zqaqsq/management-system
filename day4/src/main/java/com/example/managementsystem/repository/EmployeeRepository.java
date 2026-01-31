package com.example.managementsystem.repository;

import com.example.managementsystem.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    // 根据部门ID查询员工
    List<Employee> findByDepartmentId(Long departmentId);

    // 根据姓名模糊查询
    List<Employee> findByNameContaining(String name);
    
    // 综合筛选查询 - 支持姓名、部门、状态、性别筛选
    @Query("SELECT e FROM Employee e WHERE " +
           "(:name IS NULL OR e.name LIKE %:name%) AND " +
           "(:departmentId IS NULL OR e.departmentId = :departmentId) AND " +
           "(:status IS NULL OR e.status = :status) AND " +
           "(:gender IS NULL OR e.gender = :gender)")
    Page<Employee> findEmployeesWithFilters(
            @Param("name") String name,
            @Param("departmentId") Long departmentId,
            @Param("status") String status,
            @Param("gender") String gender,
            Pageable pageable);
}
