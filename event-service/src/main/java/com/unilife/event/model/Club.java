package com.unilife.event.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Club {
    private Long id;
    private String nom;
    private String description;
    private String responsable;
    private String email;
    private String telephone;
    private Integer nombreMembres;
    private String categorie;
}

