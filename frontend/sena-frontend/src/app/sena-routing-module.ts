import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// ✅ IMPORTACIÓN CORRECTA (una carpeta arriba)
import { UsuariosComponent } from './modules/usuarios/usuarios.component';
import { AgregarUsuarioComponent } from './modules/usuarios/agregar-usuario/agregar-usuario.component'; // componente para agregar

const routes: Routes = [
  {
    path: '',
    component: UsuariosComponent
  },
  {
    path: 'crear',
    component: AgregarUsuarioComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SenaRoutingModule {}
