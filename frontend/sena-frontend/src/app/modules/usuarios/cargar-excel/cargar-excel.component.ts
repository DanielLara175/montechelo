// frontend/sena-frontend/src/app/modules/agregar-usuario/cargar-excel/cargar-excel.component.ts

import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-cargar-excel',
  templateUrl: './cargar-excel.component.html',
  styleUrls: ['./cargar-excel.component.scss']
})
export class CargarExcelComponent implements OnInit, OnDestroy, AfterViewInit {
  
  private apiUrl = 'http://localhost:8000/api/excel';
  private ws: WebSocket | null = null;
  
  // Estado de carga
  selectedFile: File | null = null;
  isUploading = false;
  uploadProgress = 0;
  uploadStage = '';
  uploadMessage = '';
  
  // Datos del Excel
  uploadId: string = '';
  excelData: any[] = [];
  columns: string[] = [];
  totalRows = 0;
  fileDuplicateCount = 0;
  dbDuplicateCount = 0;
  fileDuplicates: any[] = [];
  dbDuplicates: string[] = [];
  
  // Estadísticas
  canInsertCount = 0;
  
  // Modo edición
  editMode = false;
  editingCell: { row: number, col: string } | null = null;
  
  // Gráficos
  pieChart: Chart | null = null;
  barChart: Chart | null = null;
  
  // Filtros
  searchTerm = '';
  filteredData: any[] = [];
  
  // Estado de guardado
  isSaving = false;
  saveResult: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.connectWebSocket();
  }

  ngOnDestroy(): void {
    this.disconnectWebSocket();
    this.destroyCharts();
  }

  ngAfterViewInit(): void {
    console.log('Vista inicializada - Canvas disponibles');
  }

  // ============================================================
  // WebSocket
  // ============================================================
  connectWebSocket(): void {
    this.ws = new WebSocket('ws://localhost:8000/api/excel/ws/progress');
    
    this.ws.onopen = () => console.log('WebSocket conectado');
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.uploadProgress = data.progress || 0;
      this.uploadStage = data.stage || '';
      this.uploadMessage = data.message || '';
    };
    
    this.ws.onerror = (error) => console.error('Error WebSocket:', error);
    this.ws.onclose = () => console.log('WebSocket desconectado');
  }

  disconnectWebSocket(): void {
    if (this.ws) this.ws.close();
  }

  // ============================================================
  // Selección de archivo
  // ============================================================
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      this.selectedFile = file;
      this.resetState();
    } else {
      alert('Selecciona un archivo Excel válido (.xlsx o .xls)');
    }
  }

  // ============================================================
  // Subir Excel
  // ============================================================
  async uploadExcel(): Promise<void> {
    if (!this.selectedFile) {
      alert('Selecciona un archivo primero');
      return;
    }

    this.isUploading = true;
    this.uploadProgress = 0;
    
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    try {
      const response: any = await this.http.post(`${this.apiUrl}/upload`, formData).toPromise();
      
      this.uploadId = response.upload_id;
      this.excelData = response.preview;
      this.columns = response.columns;
      this.totalRows = response.total_rows;
      this.fileDuplicateCount = response.file_duplicate_count;
      this.dbDuplicateCount = response.db_duplicate_count;
      this.fileDuplicates = response.file_duplicates;
      this.dbDuplicates = response.db_duplicates;
      this.canInsertCount = response.statistics.can_insert;
      
      this.filteredData = [...this.excelData];
      
      await this.loadFullData();
      await this.loadStatistics();
      
      this.isUploading = false;
      
    } catch (error: any) {
      console.error('Error:', error);
      alert(error.error?.detail || 'Error al cargar el archivo Excel');
      this.isUploading = false;
    }
  }

  // ============================================================
  // Cargar datos completos
  // ============================================================
  async loadFullData(): Promise<void> {
    try {
      const response: any = await this.http.get(`${this.apiUrl}/data/${this.uploadId}`).toPromise();
      this.excelData = response.data;
      this.filteredData = [...this.excelData];
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  }

  // ============================================================
  // Guardar en Base de Datos
  // ============================================================
  async saveToDatabase(skipDuplicates: boolean = true): Promise<void> {
    if (!confirm(`¿Guardar ${this.canInsertCount} registros en la base de datos?`)) {
      return;
    }

    this.isSaving = true;
    this.saveResult = null;

    try {
      const response: any = await this.http.post(
        `${this.apiUrl}/save-to-db/${this.uploadId}`,
        null,
        { params: { skip_duplicates: skipDuplicates } }
      ).toPromise();
      
      this.saveResult = response;
      alert(response.message);
      
      if (response.errors.length > 0) {
        console.warn('Errores al insertar:', response.errors);
      }
      
      this.isSaving = false;
      
    } catch (error: any) {
      console.error('Error al guardar:', error);
      alert(error.error?.detail || 'Error al guardar en base de datos');
      this.isSaving = false;
    }
  }

  // ============================================================
  // Eliminar duplicados del archivo
  // ============================================================
  async removeDuplicates(): Promise<void> {
    if (!confirm(`¿Eliminar ${this.fileDuplicateCount} duplicados del archivo?`)) {
      return;
    }

    try {
      const response: any = await this.http.post(
        `${this.apiUrl}/remove-duplicates/${this.uploadId}`, 
        {}
      ).toPromise();
      
      this.excelData = response.data;
      this.filteredData = [...this.excelData];
      this.totalRows = response.total_rows;
      this.fileDuplicateCount = 0;
      this.fileDuplicates = [];
      
      alert(response.message);
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar duplicados');
    }
  }

  // ============================================================
  // Edición
  // ============================================================
  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (!this.editMode) this.editingCell = null;
  }

  startEdit(rowIndex: number, column: string): void {
    if (this.editMode) {
      this.editingCell = { row: rowIndex, col: column };
    }
  }

  async saveEdit(rowIndex: number, column: string, newValue: any): Promise<void> {
    try {
      await this.http.put(
        `${this.apiUrl}/update-cell/${this.uploadId}`,
        null,
        { params: { row_index: rowIndex, column, value: newValue } }
      ).toPromise();
      
      this.excelData[rowIndex][column] = newValue;
      this.editingCell = null;
      
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar cambios');
    }
  }

  isEditing(rowIndex: number, column: string): boolean {
    return this.editingCell?.row === rowIndex && this.editingCell?.col === column;
  }

  // ============================================================
  // Búsqueda
  // ============================================================
  onSearch(): void {
    if (!this.searchTerm) {
      this.filteredData = [...this.excelData];
      return;
    }

    this.filteredData = this.excelData.filter(row => {
      return Object.values(row).some(val => 
        String(val).toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    });
  }

  // ============================================================
  // Estadísticas y gráficos
  // ============================================================
  async loadStatistics(): Promise<void> {
    try {
      const response: any = await this.http.get(`${this.apiUrl}/statistics/${this.uploadId}`).toPromise();
      
      console.log('Datos de gráficos recibidos:', response);
      
      // Delay más largo para asegurar que el DOM esté listo
      setTimeout(() => {
        this.createPieChart(response.pie_chart);
        this.createBarChart(response.bar_chart);
      }, 300);
      
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  }

  createPieChart(data: any): void {
    if (!data || !data.labels || data.labels.length === 0) return;

    // Esperar a que el DOM esté listo
    setTimeout(() => {
      const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
      if (!ctx) return;

      // Destruir gráfico anterior si existe
      if (this.pieChart) {
        this.pieChart.destroy();
      }

      this.pieChart = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: data.labels,
          datasets: [{
            data: data.values,
            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { position: 'bottom' },
            title: { display: true, text: data.column }
          }
        }
      });
    }, 100);
  }

  createBarChart(data: any): void {
    console.log('Intentando crear gráfico de barras con datos:', data);
    
    if (!data || !data.labels || data.labels.length === 0) {
      console.warn('No hay datos para el gráfico de barras');
      return;
    }

    const ctx = document.getElementById('barChart') as HTMLCanvasElement;
    if (!ctx) {
      console.error('⚠️ Canvas barChart NO encontrado en el DOM');
      return;
    }
    
    console.log('✅ Canvas barChart encontrado');

    // Destruir gráfico anterior si existe
    if (this.barChart) {
      this.barChart.destroy();
    }

    try {
      this.barChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.labels,
          datasets: [{
            label: data.column,
            data: data.values,
            backgroundColor: '#36A2EB'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,  // CAMBIAR A FALSE
          plugins: {
            legend: { display: false },
            title: { display: true, text: data.column }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
      console.log('✅ Gráfico de barras creado exitosamente');
    } catch (error) {
      console.error('❌ Error al crear gráfico de barras:', error);
    }
}

  destroyCharts(): void {
    if (this.pieChart) {
      this.pieChart.destroy();
      this.pieChart = null;
    }
    if (this.barChart) {
      this.barChart.destroy();
      this.barChart = null;
    }
  }

  // ============================================================
  // Exportar
  // ============================================================
  exportExcel(): void {
    window.open(`${this.apiUrl}/export/${this.uploadId}`, '_blank');
  }

  // ============================================================
  // Reset
  // ============================================================
  resetState(): void {
    this.excelData = [];
    this.columns = [];
    this.totalRows = 0;
    this.fileDuplicateCount = 0;
    this.dbDuplicateCount = 0;
    this.uploadProgress = 0;
    this.editMode = false;
    this.saveResult = null;
    this.destroyCharts();
  }

}


