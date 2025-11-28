import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { UsuariosService } from '../../../services/usuarios.service';

@Component({
  selector: 'app-agregar-usuario',
  templateUrl: './agregar-usuario.component.html',
  styleUrls: ['./agregar-usuario.component.scss']
})
export class AgregarUsuarioComponent {

  usuario = {
    name: '',
    email: ''
  };

  isLoading = false;

  constructor(
    private usuariosService: UsuariosService,
    private router: Router
  ) {}

  guardarUsuario(form?: NgForm): void {
    
    if (form && form.invalid) {
      alert('⚠️ Por favor completa todos los campos correctamente');
      return;
    }

    if (!this.usuario.name.trim() || !this.usuario.email.trim()) {
      alert('⚠️ Todos los campos son obligatorios');
      return;
    }

    this.isLoading = true;

    this.usuariosService.crearUsuario(this.usuario).subscribe({
      next: (res) => {
        console.log("✅ Usuario creado:", res);
        alert('✅ Usuario creado exitosamente');
        this.isLoading = false;
        this.router.navigate(['/usuarios']);
      },
      error: (err: any) => {
        console.error('❌ Error:', err);
        this.isLoading = false;
        
        if (err.status === 400) {
          alert('❌ Datos inválidos. Verifica el correo electrónico.');
        } else if (err.status === 409) {
          alert('❌ Este correo ya está registrado.');
        } else {
          alert('❌ No se pudo crear el usuario. Intenta nuevamente.');
        }
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/usuarios']);
  }
}