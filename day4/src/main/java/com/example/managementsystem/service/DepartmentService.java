package com.example.managementsystem.service;

import com.example.managementsystem.entity.Department;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface DepartmentService {
    // 获取所有部门（支持分页）
    Page<Department> getAllDepartments(Pageable pageable);

    // 根据ID获取部门
    Optional<Department> getDepartmentById(Long id);

    // 创建部门
    Department createDepartment(Department department);

    // 更新部门
    Department updateDepartment(Long id, Department departmentDetails);

    // 删除部门
    void deleteDepartment(Long id);

    // 根据部门名称查询
    Optional<Department> getDepartmentByName(String name);
    
    // 综合筛选部门
    Page<Department> getDepartmentsWithFilters(String departmentName, Pageable pageable);
}
