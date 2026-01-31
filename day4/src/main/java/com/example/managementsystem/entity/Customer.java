package com.example.managementsystem.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

@Entity
@Table(name = "customer")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "客户名称不能为空")
    @Column(name = "customer_name", nullable = false)
    private String customerName;

    private String contactPerson;

    private String phone;

    @Email(message = "邮箱格式不正确")
    private String email;

    private String address;

    private String status;
}
