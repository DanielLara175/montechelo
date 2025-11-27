import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { UsuariosComponent } from './usuarios.component';
import { AgregarUsuarioComponent } from './agregar-usuario/agregar-usuario.component';
import { CargarExcelComponent } from './cargar-excel/cargar-excel.component';

const routes: Routes = [
  {
    path: '',
    component: UsuariosComponent
  },
  {
    path: 'crear',
    component: AgregarUsuarioComponent
  },
  {
    path: 'cargar-excel',
    component: CargarExcelComponent
  }
];

@NgModule({
  declarations: [
    UsuariosComponent,
    AgregarUsuarioComponent,
    CargarExcelComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]
})
export class UsuariosModule { }