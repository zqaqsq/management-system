package com.example.managementsystem.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;

@Entity
@Table(name = "employee")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "员工姓名不能为空")
    @Column(nullable = false)
    private String name;

    @NotNull(message = "年龄不能为空")
    @Positive(message = "年龄必须为正数")
    private Integer age;

    @NotBlank(message = "性别不能为空")
    private String gender;

    @NotBlank(message = "职位不能为空")
    private String position;

    @NotNull(message = "部门ID不能为空")
    @Column(name = "department_id")
    private Long departmentId;

    private String phone;

    private String status;
}
