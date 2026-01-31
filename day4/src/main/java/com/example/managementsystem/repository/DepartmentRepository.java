package com.example.managementsystem.repository;

import com.example.managementsystem.entity.Department;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    // 根据部门名称查询
    Optional<Department> findByDepartmentName(String departmentName);
    
    // 综合筛选查询 - 只支持部门名称筛选（因为实体中没有createdAt属性）
    @Query("SELECT d FROM Department d WHERE " +
           "(:departmentName IS NULL OR d.departmentName LIKE %:departmentName%)")
    Page<Department> findDepartmentsWithFilters(
            @Param("departmentName") String departmentName,
            Pageable pageable);
}
