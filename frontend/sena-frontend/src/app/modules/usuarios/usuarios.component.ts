import { Component, OnInit } from '@angular/core';
import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss']
})
export class UsuariosComponent implements OnInit {

  usuarios: any[] = [];
  usuariosFiltrados: any[] = [];
  usuariosPaginados: any[] = [];

  cargando = false;
  errorMsg: string | null = null;

  searchTerm = '';

  paginaActual = 1;
  itemsPorPagina = 10;
  totalPaginas = 1;
  paginas: number[] = [];

  constructor(private usuariosService: UsuariosService) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.errorMsg = null;

    this.usuariosService.getUsuarios().subscribe({
      next: (data: any) => {
        console.log('✅ Usuarios cargados:', data);
        this.usuarios = Array.isArray(data) ? data : [];
        this.usuariosFiltrados = [...this.usuarios];
        this.calcularPaginacion();
        this.actualizarPaginacion();
        this.cargando = false;
      },
      error: (err: any) => {
        console.error('❌ Error al cargar usuarios:', err);
        this.errorMsg = 'No se pudieron cargar los usuarios. Intenta nuevamente.';
        this.cargando = false;
      }
    });
  }

  filtrarUsuarios(): void {
    const termino = this.searchTerm.toLowerCase().trim();

    if (!termino) {
      this.usuariosFiltrados = [...this.usuarios];
    } else {
      this.usuariosFiltrados = this.usuarios.filter(usuario =>
        usuario.name.toLowerCase().includes(termino) ||
        usuario.email.toLowerCase().includes(termino)
      );
    }

    this.paginaActual = 1;
    this.calcularPaginacion();
    this.actualizarPaginacion();
  }

  eliminarUsuario(id: number): void {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

    this.usuariosService.deleteUsuario(id).subscribe({
      next: () => {
        console.log('✅ Usuario eliminado:', id);
        alert('✅ Usuario eliminado exitosamente');
        this.cargarUsuarios();
      },
      error: (err: any) => {
        console.error('❌ Error al eliminar:', err);
        alert('❌ No se pudo eliminar el usuario');
      }
    });
  }

  calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.usuariosFiltrados.length / this.itemsPorPagina);
    this.generarPaginas();
  }

  generarPaginas(): void {
    this.paginas = [];
    const maxPaginasVisibles = 5;
    
    let inicio = Math.max(1, this.paginaActual - 2);
    let fin = Math.min(this.totalPaginas, inicio + maxPaginasVisibles - 1);

    if (fin - inicio < maxPaginasVisibles - 1) {
      inicio = Math.max(1, fin - maxPaginasVisibles + 1);
    }

    for (let i = inicio; i <= fin; i++) {
      this.paginas.push(i);
    }
  }

  actualizarPaginacion(): void {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    const fin = inicio + this.itemsPorPagina;
    this.usuariosPaginados = this.usuariosFiltrados.slice(inicio, fin);
  }

  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    
    this.paginaActual = pagina;
    this.generarPaginas();
    this.actualizarPaginacion();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get rangoInicio(): number {
    if (this.usuariosFiltrados.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get rangoFin(): number {
    const fin = this.paginaActual * this.itemsPorPagina;
    return Math.min(fin, this.usuariosFiltrados.length);
  }
}