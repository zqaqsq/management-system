package com.example.managementsystem.service.impl;

import com.example.managementsystem.entity.Department;
import com.example.managementsystem.repository.DepartmentRepository;
import com.example.managementsystem.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import javax.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Autowired
    public DepartmentServiceImpl(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Override
    public Page<Department> getAllDepartments(Pageable pageable) {
        return departmentRepository.findAll(pageable);
    }

    @Override
    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }

    @Override
    public Department createDepartment(Department department) {
        // 检查部门名称是否已存在
        if (departmentRepository.findByDepartmentName(department.getDepartmentName()).isPresent()) {
            throw new IllegalArgumentException("Department with name " + department.getDepartmentName() + " already exists");
        }
        return departmentRepository.save(department);
    }

    @Override
    public Department updateDepartment(Long id, Department departmentDetails) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Department not found with id: " + id));

        // 如果部门名称改变，检查新名称是否已存在
        if (!department.getDepartmentName().equals(departmentDetails.getDepartmentName()) &&
                departmentRepository.findByDepartmentName(departmentDetails.getDepartmentName()).isPresent()) {
            throw new IllegalArgumentException("Department with name " + departmentDetails.getDepartmentName() + " already exists");
        }

        department.setDepartmentName(departmentDetails.getDepartmentName());
        department.setDescription(departmentDetails.getDescription());

        return departmentRepository.save(department);
    }

    @Override
    public void deleteDepartment(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new EntityNotFoundException("Department not found with id: " + id);
        }
        departmentRepository.deleteById(id);
    }

    @Override
    public Optional<Department> getDepartmentByName(String name) {
        return departmentRepository.findByDepartmentName(name);
    }
    
    @Override
    public Page<Department> getDepartmentsWithFilters(String departmentName, Pageable pageable) {
        return departmentRepository.findDepartmentsWithFilters(departmentName, pageable);
    }
}
